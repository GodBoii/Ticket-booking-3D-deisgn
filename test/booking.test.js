import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { sites, startSite } from "../scripts/projects.mjs";
const data = await Promise.all(
  sites.map((name) => import("../" + name + "/src/data.js")),
);
const { day, adjacent } = data[0];
const layout = (type, ...args) => data[type].layout(type, ...args);
const schedules = data.map(({ site }) => site.schedule);
const services = data.map(({ site }) => site.services);
const slotKey = (slot) => data[slot.type].slotKey(slot);
const ticketDetails = (ticket) => data[ticket.type].ticketDetails(ticket);
const running = [];
before(async () => {
  for (const name of sites) running.push(await startSite(name, true));
});
after(() => running.forEach(({ server }) => server.kill()));
async function browser(type = 0) {
  const url = running[type].url + "/api/";
  const cookie = (await fetch(url + "tickets")).headers
    .get("set-cookie")
    .split(";")[0];
  return (payload, path = "tickets", method = payload ? "POST" : "GET") =>
    fetch(url + path, {
      method,
      headers: { cookie, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
}
const booking = (type) => ({
  type,
  name: "Tester",
  trip: 0,
  date: day(1),
  time: schedules[type][0],
  seats: [layout(type).seats.find((s) => !s.blocked).id],
});
test("all eight categories, adjacent seats, totals and release", async () => {
  for (let t = 0; t < sites.length; t++) {
    const request = await browser(t);
    const { seats, split } = layout(t);
    assert.equal(new Set(seats.map((s) => s.id)).size, seats.length);
    const group = adjacent(seats, split, 2, (s) => s.blocked, 0);
    assert.equal(group.length, 2);
    assert.equal(group[0].r, group[1].r);
    assert.notEqual(group[1].c, split);
    const payload = { ...booking(t), seats: group.map((s) => s.id), total: 1 };
    if (t === 7) payload.snacks = [2, 1];
    const r = await request(payload);
    assert.equal(r.status, 200);
    const ticket = await r.json();
    assert.equal(
      ticket.total,
      group[0].price + group[1].price + (t === 7 ? 470 : 0),
    );
    assert.deepEqual(
      await (await request({}, "tickets/" + ticket.id, "DELETE")).json(),
      { cancelled: true },
    );
    assert.deepEqual(
      await (
        await request(
          undefined,
          "seats?slot=" + encodeURIComponent(slotKey(payload)),
        )
      ).json(),
      [],
    );
  }
});
test("concurrent checkout, rollback and per-browser cancellation", async () => {
  const a = await browser(),
    b = await browser();
  const p = booking(0);
  const results = await Promise.all([a(p), b(p)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
  const ok = results.findIndex((r) => r.ok);
  const owner = [a, b][ok],
    other = [b, a][ok];
  const ticket = await results[ok].json();
  assert.deepEqual(await (await other()).json(), []);
  assert.equal((await owner().then((r) => r.json()))[0].id, ticket.id);
  assert.equal(
    (await other({}, "tickets/" + ticket.id, "DELETE").then((r) => r.json()))
      .cancelled,
    false,
  );
  assert.equal((await other({ ...p, seats: ["1B", "1A"] })).status, 409);
  assert.equal((await other({ ...p, seats: ["1B"] })).status, 200);
});
test("same number in different stands has independent availability", async () => {
  const request = await browser(4);
  for (let section = 0; section < 4; section++) {
    const p = { ...booking(4), section, seats: ["A1"] };
    assert.equal((await request(p)).status, 200);
    assert.equal((await request(p)).status, 409);
  }
});
test("invalid orders are rejected", async () => {
  const request = await browser();
  for (const invalid of [
    { date: day(-1) },
    { date: day(91) },
    { name: "  " },
    { time: "01:50" },
    { type: 99 },
    { section: 1 },
    { seats: [] },
    { seats: ["1A", "1A"] },
    { seats: ["99Z"] },
    { seats: ["1A", "1B", "1C", "1D", "1E", "1F", "2A"] },
    { snacks: [1, 0] },
    { type: 7, snacks: [-1, 0], time: "11:00" },
    { seats: [layout(0).seats.find((s) => s.blocked).id] },
  ]) {
    assert.equal((await request({ ...booking(0), ...invalid })).status, 400);
  }
});
test("local train and state bus have independent schedules and layouts", async () => {
  for (const [type, time, price, size] of [
    [1, "06:20", 20, 60],
    [2, "06:30", 190, 55],
  ]) {
    const request = await browser(type);
    const model = layout(type, 0, 1);
    assert.equal(model.seats.length, size);
    const p = {
      ...booking(type),
      section: 1,
      seats: [model.seats.find((s) => !s.blocked).id],
    };
    assert.equal((await request(p)).status, 400);
    const r = await request({ ...p, time });
    assert.equal(r.status, 200);
    assert.equal((await r.json()).total, price);
  }
});

test("MSRTC buses keep independent inventory and historical ticket details", async () => {
  const request = await browser(2);
  const base = { ...booking(2), time: "09:15", trip: 0, seats: ["1A"] };
  const keys = new Set();
  for (let section = 1; section < services[2].length; section++) {
    const slot = { ...base, section };
    const model = layout(2, 0, section);
    assert.equal(model.seats.length, section === 1 ? 55 : 44);
    const result = await request(slot);
    assert.equal(result.status, 200);
    const ticket = await result.json();
    assert.equal(
      ticketDetails(ticket).operator,
      "MSRTC · " + model.service.title,
    );
    assert.equal(ticketDetails(ticket).route, "Mumbai → Pune");
    assert.equal((await request(slot)).status, 409);
    keys.add(slotKey(slot));
  }
  assert.equal(keys.size, 5);
  assert.equal((await request({ ...base, section: 6 })).status, 400);
  assert.deepEqual(ticketDetails({ ...base, section: 1 }), {
    operator: "Karnataka Sarige",
    route: "Bengaluru → Mysuru",
  });
});

test("boats retain independent reservations and the original ferry slot", async () => {
  const request = await browser(3);
  const base = { ...booking(3), date: day(6) };
  assert.equal(slotKey(base), slotKey({ ...base, section: 0 }));
  const boats = [0, 1, 2].map((section) => layout(3, 0, section));
  assert.deepEqual(
    boats.map((m) => m.seats.length),
    [60, 48, 32],
  );
  const common = boats[2].seats.find((s) =>
    boats.every((m) => m.seats.some((q) => q.id === s.id && !q.blocked)),
  );
  for (const { section, seats } of boats) {
    const payload = { ...base, section, seats: [common.id] };
    const response = await request(payload);
    assert.equal(response.status, 200);
    const ticket = await response.json();
    assert.equal(ticket.total, seats.find((s) => s.id === common.id).price);
    assert.ok(
      ticketDetails(ticket).operator.includes(services[3][section].title),
    );
    assert.equal((await request(payload)).status, 409);
  }
  assert.equal((await request({ ...base, section: 3 })).status, 400);
  assert.equal(
    (await request({ ...base, section: 2, seats: ["9F"] })).status,
    400,
  );
});

test("cinema boxes support pairs, mixed-level checkout and release", async () => {
  const { seats, split } = layout(7);
  const balcony = seats.filter((s) => s.deck);
  assert.equal(balcony.length, 32);
  assert.equal(new Set(balcony.map((s) => [s.x, s.y, s.z].join(","))).size, 32);
  for (const deck of [1, 2]) {
    const pair = adjacent(seats, split, 2, (s) => s.blocked, deck);
    assert.equal(pair.length, 2);
    assert.ok(pair.every((s) => s.deck === deck && s.r === pair[0].r));
    assert.deepEqual(
      adjacent(seats, split, 3, () => false, deck),
      [],
    );
  }
  const request = await browser(7),
    other = await browser(7);
  const payload = booking(7);
  payload.seats.push("B1L1", "B2R8");
  const response = await request(payload);
  assert.equal(response.status, 200);
  const ticket = await response.json();
  assert.equal(ticket.total, 280 + 430 * 2);
  assert.deepEqual(ticket.seats, payload.seats);
  const upper = { ...payload, seats: ["B2R8"] };
  assert.equal((await other(upper)).status, 409);
  assert.equal((await request({ ...payload, seats: ["B2R9"] })).status, 400);
  await request({}, "tickets/" + ticket.id, "DELETE");
  const released = await other(upper);
  assert.equal(released.status, 200);
  await other({}, "tickets/" + (await released.json()).id, "DELETE");
});

test("each server rejects bookings for every other site", async () => {
  for (let i = 0; i < sites.length; i++) {
    const request = await browser(i);
    for (let j = 0; j < sites.length; j++) {
      if (i !== j)
        assert.equal(
          (await request(booking(j))).status,
          400,
          sites[i] + " accepted " + sites[j],
        );
    }
  }
});
