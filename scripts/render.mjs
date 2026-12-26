// Export the actual WebGL view at 1600 x 1000 without the interface.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
await mkdir("renders", { recursive: true });
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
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
  await p.goto(process.env.SEATLY_URL || "http://127.0.0.1:4826");
  const click = (name) => p.getByRole("button", { name, exact: true }).click();
  const snap = async (name) => {
    await p.waitForTimeout(800);
    const style = await p.addStyleTag({
      content: ".viewer>:not(.scene){visibility:hidden!important}",
    });
    await p
      .locator(".scene canvas[aria-label]")
      .screenshot({ path: "renders/" + name + ".jpg", quality: 93 });
    await style.evaluate((s) => s.remove());
  };
  for (const [type, i, name] of [
    [1, 0, "express"],
    [1, 1, "mumbai-local"],
    [2, 1, "karnataka-sarige"],
    [2, 0, "private-sleeper"],
  ]) {
    await p.locator(".card").nth(type).click();
    await p.locator(".services button").nth(i).click();
    await p.locator("canvas[aria-label]").waitFor();
    await click("Toggle fullscreen");
    await click("Exterior");
    await snap(name);
    await click("Choose seats");
    await snap(name + "-layout");
    await click("Map");
    const choice = {
      express: "6B",
      "mumbai-local": "5B",
      "karnataka-sarige": "6C",
      "private-sleeper": "L3A",
    }[name];
    const seat = p.getByRole("button", {
      name: new RegExp("^" + choice + " "),
    });
    if (await seat.isEnabled()) await seat.click();
    else await p.locator(".map button:enabled").nth(9).click();
    await click("Preview in 3D");
    await snap(name + "-interior");
    const before = await p.locator(".detail b").innerText();
    await click("Next seat");
    assert.notEqual(await p.locator(".detail b").innerText(), before);
    await click("Previous seat");
    assert.equal(await p.locator(".detail b").innerText(), before);
    await click("Toggle fullscreen");
    await p.locator(".brand").click();
    console.log(name);
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await click("Trains");
  await p.locator(".services button").last().click();
  await click("Quick pick");
  await click("Next seat");
  await p.waitForTimeout(500);
  await p.screenshot({
    path: "renders/mobile.jpg",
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
