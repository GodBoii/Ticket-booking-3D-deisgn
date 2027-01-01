import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const phone of [false, true]) {
    const p = await b.newPage({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1260, height: 840 },
      hasTouch: phone,
      isMobile: phone,
      reducedMotion: phone ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).click();
    await p.goto(process.env.SEATLY_URL || "http://127.0.0.1:4828");
    await click("Switch bus");
    await p.waitForTimeout(440);
    const check = async (title) => {
      await p.waitForTimeout(660);
      const state = await p
        .locator(".fleetTrack")
        .evaluate((e) => [
          e.scrollLeft / e.clientWidth,
          e.querySelector("[aria-hidden=false]").ariaLabel,
          document.querySelector(".fleetInfo b").innerText,
        ]);
      assert.equal(state[2], title);
      assert.equal(state[1], "Preview " + title + " in 3D");
      assert.equal(
        Math.round(state[0]),
        ["Lal Pari", "Parivartan", "Shivshahi", "Shivneri", "Electric"].indexOf(
          title,
        ),
      );
      assert(Math.abs(state[0] - Math.round(state[0])) < 0.01);
    };
    const track = p.locator(".fleetTrack");
    const { x, y, width, height } = await track.boundingBox();
    if (phone) {
      const dev = await p.context().newCDPSession(p);
      for (let i = 0; i < 12; i++) {
        await dev.send("Input.dispatchTouchEvent", {
          type: i ? "touchMove" : "touchStart",
          touchPoints: [
            { x: x + width * (0.83 - i * 0.055), y: y + height * 0.5 },
          ],
        });
        await p.waitForTimeout(26);
      }
      await dev.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    } else {
      await p.mouse.move(x + width * 0.8, y + height * 0.57);
      await p.mouse.down();
      await p.mouse.move(x + width * 0.21, y + height * 0.57, { steps: 13 });
      await p.mouse.up();
    }
    await check("Parivartan");
    await click("Next bus");
    await check("Shivshahi");
    await p.keyboard.press("ArrowRight");
    await check("Shivneri");
    await click("Show Electric");
    await check("Electric");
    await p.locator(".fleetSelect").click();
    await p.locator("canvas[aria-label]").waitFor();
    await p.getByText("MSRTC · Electric", { exact: true }).waitFor();
    await click("Switch bus");
    await check("Electric");
    await click("Previous bus");
    await check("Shivneri");
    await p.locator(".fleetTrack button[aria-hidden=false]").click();
    await p.getByText("MSRTC · Shivneri", { exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log(phone ? "Touch carousel passed" : "Desktop carousel passed");
  }
} finally {
  await b.close();
}
