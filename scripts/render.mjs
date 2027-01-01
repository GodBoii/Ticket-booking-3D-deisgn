import { services } from "../buses/src/data.js";
// Export the actual WebGL view at 1600 x 1000 without the interface.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const output = process.env.RENDER_DIR || "renders";
await mkdir(output, { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
});
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1.25,
  });
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const openSite = (type) => p.goto("http://127.0.0.1:" + (4826 + type));
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const snap = async (name) => {
    await p.waitForTimeout(800);
    const style = await p.addStyleTag({
      content: ".viewer>:not(.scene){visibility:hidden!important}",
    });
    await p
      .locator(".scene canvas[aria-label]")
      .screenshot({ path: output + "/" + name + ".jpg", quality: 93 });
    await style.evaluate((s) => s.remove());
  };
  for (const [type, i, name] of [
    [0, 0, "a320"],
    [1, 0, "express"],
    [1, 1, "mumbai-local"],
    ...services[2].slice(1).map(({ model }, i) => [2, i + 1, model]),
    [2, 0, "private-sleeper"],
  ]) {
    await openSite(type);
    if (type) await click(type === 1 ? "Switch train" : "Switch bus");
    if (type === 2 && i > 0) {
      const title = services[2][i].title;
      await click("Show " + title);
      await p.locator(".fleetSelect", { hasText: title }).click();
    } else if (type !== 0) await p.locator(".services button").nth(i).click();
    const canvas = p.locator("canvas[aria-label]");
    await canvas.waitFor();
    const result = await canvas.evaluate((c) => {
      const gl = c.getContext("webgl2");
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        power: gl.getContextAttributes().powerPreference,
        renderer: info
          ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
          : gl.getParameter(gl.RENDERER),
        lost: gl.isContextLost(),
      };
    });
    assert.equal(result.power, "high-performance");
    assert.equal(result.lost, false);
    console.log(name, result.renderer);
    await click("Toggle fullscreen");
    if (await p.getByRole("button", { name: "Exterior", exact: true }).count())
      await click("Exterior");
    await snap(type === 0 ? name + "-exterior" : name);
    await click("Choose seats");
    await snap(name + "-layout");
    const previews = {
      a320: [
        ["6C", "6C"],
        ["6A", "6A"],
        ["1D", "1D"],
        ["12F", "12F"],
      ],
      express: [
        ["6B", "interior"],
        ["6A", "platform"],
        ["4D", "track"],
        ["1B", "executive"],
      ],
      "mumbai-local": [
        ["5C", "interior"],
        ["5A", "platform"],
        ["6D", "reverse"],
        ["6F", "track"],
      ],

      "private-sleeper": [
        ["L3A", "interior"],
        ["L3B", "aisle"],
        ["L3C", "road"],
        ["U3A", "upper"],
        ["U3B", "double"],
      ],
    };
    for (const [choice, suffix] of previews[name] ?? [["6B", "interior"]]) {
      if (name === "private-sleeper" && choice === "U3A") {
        await click("Back to overview");
        await click("Upper");
        await snap(name + "-upper-layout");
      }
      await click("Map");
      const seat = p.getByRole("button", {
        name: new RegExp("^" + choice + " "),
      });
      if (await seat.isEnabled()) await seat.click();
      else if (type === 0) {
        await click("3D");
        console.warn("Skipped reserved seat", choice);
        continue;
      } else await p.locator(".map button:enabled").nth(9).click();
      await click("Preview in 3D");
      await snap(name + "-" + suffix);
    }
    if (type !== 0) {
      const before = await p.locator(".detail b").innerText();
      await click("Next seat");
      assert.notEqual(await p.locator(".detail b").innerText(), before);
      await click("Previous seat");
      assert.equal(await p.locator(".detail b").innerText(), before);
    }
    await click("Toggle fullscreen");
    await p.locator(".brand").click();
    console.log(name);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await openSite(1);
  await click("Switch train");
  await p.locator(".services button").last().click();
  await click("Quick pick");
  await click("Next seat");
  await p.waitForTimeout(500);
  await p.screenshot({
    path: output + "/mobile.jpg",
    quality: 85,
    fullPage: true,
  });
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await click("Switch train");
  await p.locator(".services button").first().click();
  await p.getByText("Express train", { exact: true }).waitFor();
  assert.deepEqual(errors, []);
  console.log("Verified mobile and comparison controls");
} finally {
  await b.close();
}
