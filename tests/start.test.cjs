const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { events, median, group, times, connectionWindow } = require("../src/starts.js");
const example = events[9];

test("the flag count describes driver observations, independently of the traces", () => {
  assert.deepEqual(
    events.filter((e) => e.at).map((e) => e.day),
    [11, 15, 18],
  );
  assert.equal(group.length, 7);
  assert.equal(events.length, 10);
  assert.equal(times.length, 49);
  for (const e of events) {
    assert.equal(e.samples.length, times.length);
    assert.ok(e.samples.every((s) => s === null || (s.length === 2 && s.every(Number.isFinite))));
    if (e.at) assert.ok(e.samples[e.at * 2][0] < median[e.at * 2][0]);
  }
});
test("replay compares identical offsets and excludes all flagged events", () => {
  const i = times.indexOf(example.at);
  assert.deepEqual(example.samples[i], [660, 13.6]);
  assert.deepEqual(median[i], [1020, 14.2]);
  for (const t of times.keys())
    for (const m of [0, 1]) {
      const values = events.filter((e) => !e.at).map((e) => e.samples[t][m]);
      assert.equal(values.filter((r) => r < median[t][m]).length, 3);
      assert.equal(values.filter((r) => r > median[t][m]).length, 3);
    }
});
test("a connection after the marker leaves a hole, even half a second late", () => {
  assert.equal(connectionWindow(example, 8.5).atFlag, null);
  assert.equal(connectionWindow(example, 10).count, 29);
  assert.equal(connectionWindow(example, 3).count, 43);
  assert.equal(connectionWindow(example, 0).count, 49);
  assert.deepEqual(connectionWindow(example, 8).atFlag, [660, 13.6]);
  assert.equal(connectionWindow(group[0], 0).atFlag, null);
  assert.equal(connectionWindow(events[6], 0).count, 43);
  assert.equal(events[6].samples[5], null);
  assert.equal(events[6].samples[6].length, 2);
});
test("changing a voice marker leaves the underlying record alone", () => {
  const a = connectionWindow(example, 0);
  const b = connectionWindow({ ...example, at: 12 }, 0);
  assert.deepEqual(a.readings, b.readings);
  assert.notDeepEqual(a.atFlag, b.atFlag);
});
test("both builds work locally with self-contained assets and no sending code", () => {
  for (const path of ["docs/index.html", "docs/build/index.html"]) {
    const html = fs.readFileSync(path, "utf8");
    assert.match(html, /simulated data/i);
    assert.doesNotMatch(
      html,
      /\{\{\w+\}\}|<script[^>]*\bsrc=|(?:src|action)=["']https?:|fetch\(|XMLHttpRequest|WebSocket\(|sendBeacon|mailto:|navigator\.(?:bluetooth|serial|geolocation|mediaDevices)|[a-z]:[\\/]Users[\\/]/i,
    );
    assert.match(html, /SIL OPEN FONT LICENSE/i);
    assert.match(html, /function connectionWindow/);
  }
});
