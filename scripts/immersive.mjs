import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";

const server = spawn(process.execPath, ["server.js"], {
  env: { ...process.env, DB_PATH: ":memory:", PORT: "0" },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  const url = String((await once(server.stdout, "data"))[0])
    .trim()
    .split(" ")
    .pop();
  browser = await chromium.launch({ channel: "chrome" });
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1280, height: 800 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const check = async (path) => {
      await page.waitForURL(url + "/#" + path);
      assert.equal(await page.locator("dialog").count(), 0);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    await page.goto(url);
    await click("Ferries");
    await check("/ferries");
    await page.locator(".services button").nth(1).click();
    const path = "/ferries/coral-swift";
    await check(path);
    await page.locator(".scene canvas[aria-label]").waitFor();
    const bounds = await page.locator(".viewer").boundingBox();
    assert.deepEqual(bounds, { x: 0, y: 0, ...page.viewportSize() });
    await click("Map");
    await page.locator(".map button:enabled").first().click();
    await click("Add seat");
    await click("Booking details");
    await check(path + "/details");
    await page.reload();
    await click("Review booking");
    await check(path + "/review");
    await page.goBack();
    await check(path + "/details");
    await page.goForward();
    await page.getByLabel("Ticket holder").fill("Seat test");
    await click("Confirm reservation");
    await page
      .getByRole("heading", { name: "Reservation confirmed" })
      .waitFor();
    await page.reload();
    await click("Cancel ticket");
    await click("Confirm cancellation");
    await check("/tickets");
    await click("Explore tickets");
    await click("Football");
    await check("/football");
    await page.locator("canvas[aria-label]").waitFor();
    await click("East");
    await page
      .locator(".standSwitch button[aria-pressed=true]", { hasText: "East" })
      .waitFor();
    await click("Map");
    await page.locator(".map button:enabled").nth(5).click();
    await click("Preview in 3D");
    await page.locator("canvas[aria-label]").waitFor();
    await click("Back to overview");
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      mobile ? "Mobile" : "Desktop",
      "routing, booking and cancellation passed",
    );
  }
} finally {
  await browser?.close();
  server.kill();
}
