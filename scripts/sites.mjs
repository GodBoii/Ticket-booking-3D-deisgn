import assert from "node:assert/strict";
import { chromium } from "playwright";
import { sites, startSite } from "./projects.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [i, name] of sites.entries()) {
    const { server, url } = await startSite(name, true);
    const page = await browser.newPage({
      viewport:
        i % 2 ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      reducedMotion: i % 2 ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    page.setDefaultTimeout(15000);
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    try {
      await page.goto(url);
      const canvas = page.locator("canvas[aria-label]");
      await canvas.waitFor();
      await page
        .getByRole("button", { name: "Choose seats", exact: true })
        .waitFor();
      assert.equal(
        (await page.locator(".brand").innerText()).toLowerCase(),
        name,
      );
      assert.equal(
        await canvas.evaluate((c) => !c.getContext("webgl2").isContextLost()),
        true,
      );
      if (process.env.SCREENSHOTS)
        await page.screenshot({ path: "checks/site-" + name + ".jpg" });
      await click("Choose seats");
      await click("Map");
      await page.locator(".map button:enabled").first().waitFor();
      await click("My tickets");
      await page.locator(".empty").waitFor();
      await page.goBack();
      await canvas.waitFor();
      await page.goto(url + "/#/foreign-site");
      await canvas.waitFor();
      assert.equal(
        (await page.locator(".brand").innerText()).toLowerCase(),
        name,
      );
      assert.deepEqual(errors, []);
      console.log(name, "passed");
    } catch (e) {
      console.error(name, errors, e.message);
      process.exitCode = 1;
    } finally {
      await page.close();
      server.kill();
    }
  }
} finally {
  await browser.close();
}
