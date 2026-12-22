const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { weeks, records, summary, exportBook, project } = require("../src/memory-data.js");
const base = summary(weeks, records());
test("The tire answer joins the service date, owner entries and cold readings", () => {
  assert.equal(weeks.length, 25);
  assert.equal((Date.parse(weeks.at(-1).date) - Date.parse(weeks[0].date)) / 604800000, 24);
  assert.equal(weeks.at(-1).mi - weeks[0].mi, 7620);
  assert.equal(base.oil.date, "2026-09-02");
  assert.equal(base.oil.mi, 40000);
  assert.equal(base.age, 3620);
  assert.equal(base.groups[0].wheel, "Right rear");
  assert.deepEqual(
    base.groups.map((g) => g.list.length),
    [3, 0, 0, 0],
  );
  assert.deepEqual(
    base.air.map((e) => [e.date, weeks[e.week].coldPsi[e.wheel]]),
    [
      ["2026-09-23", 70],
      ["2026-10-28", 69],
      ["2026-12-02", 69],
    ],
  );
  for (const e of records()) {
    assert.equal(weeks[e.week].id, e.weekId);
    assert.equal(weeks[e.week].mi, e.mi);
    assert.equal(weeks[e.week].date, e.date);
  }
});
test("Trial events are deduplicated, scoped to the fixture, resettable and never create new readings", () => {
  const before = JSON.stringify(exportBook([]));
  const both = exportBook(["bogus", "air", "air", "oil"]);
  assert.equal(both.simulated, true);
  assert.equal(both.events.length, 7);
  assert.deepEqual(both.weeks, weeks);
  assert.equal(summary(weeks, records(["air"])).groups[0].list.length, 4);
  const updated = summary(weeks, both.events);
  assert.equal(updated.age, 0);
  assert.equal(updated.air.length, 0); // same day isn't evidence of sequence
  assert.equal(both.events.filter((e) => e.type === "air").length, 4);
  assert.equal(JSON.stringify(exportBook([])), before);
});
test("Engine comparisons use four actual climbs at either end and preserve a missing week", () => {
  assert.equal(weeks[7].climb, null);
  assert.equal(base.engine.length, 24);
  assert.ok(base.engine.every((w) => w.climb.mph === 50));
  assert.equal(base.avgStart, 50.5);
  assert.equal(base.avgEnd, 63.5);
  assert.equal(base.delta, 13);
  assert.equal(summary(weeks.slice(0, 8), records([])).delta, null);
});
test("Separate shop gauge readings never fill the intervening gaps", () => {
  assert.deepEqual(
    base.pump.map((w) => w.pumpPsi),
    [840, 855, 820, 795, 760, 745],
  );
  assert.equal(base.change, -95);
  assert.equal(weeks.filter((w) => w.pumpPsi === null).length, 19);
  assert.equal(summary(weeks.slice(0, 3), []).change, null);
});
test("Projected mileage compares recorded intervals and recalculates after service", () => {
  const p = project(base, 650);
  assert.deepEqual(p, { previous: 4000, tripMiles: 650, reach: 380, atEnd: 4270, finish: 44270 });
  assert.equal(project(base, 380).atEnd, p.previous);
  assert.equal(project(base, 0).atEnd, 3620);
  assert.equal(project(summary(weeks, records(["oil"])), 650).previous, 3620);
  assert.equal(project(base, -5), null);
  assert.equal(project(summary(weeks, []), 30), null);
});
test("The downloadable workshop runs locally with embedded assets and no sending or hardware code", () => {
  const html = fs.readFileSync("docs/memory/index.html", "utf8");
  assert.match(html, /Simulated data/);
  assert.match(html, /SIL OPEN FONT LICENSE/);
  for (const name of [
    "memory-data.js",
    "memory.js",
    "memory.css",
    "matches.js",
    "handoff.js",
    "handoff.css",
  ])
    assert.ok(html.includes(fs.readFileSync("src/" + name, "utf8")));
  assert.doesNotMatch(
    html,
    /\{\{\w+\}\}|<script[^>]*\bsrc=|(?:src|action)=["']https?:|fetch\(|XMLHttpRequest|WebSocket\(|sendBeacon|mailto:|navigator\.(?:bluetooth|serial|geolocation|mediaDevices)|[a-z]:[\\/]Users[\\/]/i,
  );
});
