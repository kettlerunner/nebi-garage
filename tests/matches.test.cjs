const { test } = require("node:test");
const assert = require("node:assert/strict");
const { plan, selection, note, warranty, reminder } = require("../src/matches.js");
const { weeks, records, summary, project } = require("../src/memory-data.js");
const state = summary(weeks, records()),
  p = project(state, 650);
test("Match capabilities, confirmed fit and timing before ranking detours", () => {
  assert.equal(plan(0, 3).match.name, "Bay B");
  assert.equal(plan(1, 3).match.name, "Bay C");
  assert.equal(plan(1, 7).match.name, "Bay D");
  assert.equal(plan(1, 1).match, null);
  assert.equal(plan(0, 3).ranked[0].reasons[0], "Confirm bay height");
  assert.equal(plan(2, 2).match, null);
  for (const b of [
    { fit: false, day: 1 },
    { fit: null, day: 1 },
    { fit: true, day: null },
    { fit: true, day: 3 },
  ]) {
    assert.equal(plan(2, 3, [{ ...b, can: [2], detour: 0 }]).match, null);
  }
});
test("Each question has a scoped sample, external help and a data-free initial draft", () => {
  for (const t of [0, 1, 2, 3]) {
    const r = selection(t, state, p);
    assert.equal(r.length, [3, 6, 8, 3][t]);
    assert.match(plan(t, 7).guide[1], /^https:\/\/www\.(nhtsa\.gov|mopar\.com)\//);
    const clean = note(t, state, p, false),
      shared = note(t, state, p, true);
    assert.match(clean, /Simulated/);
    assert.ok(r.every((row) => shared.includes(row) && !clean.includes(row)));
    assert.doesNotMatch(warranty(t, state, p, false, false), /2026-|psi|mph|40,000/);
    assert.doesNotMatch(warranty(t, state, p, true, true), /650 mi|projected|trip|route|Bay [ABCD]/);
  }
});
test("Warranty scope excludes trip plans and unrelated history even after the shop preview", () => {
  const gauge = warranty(1, state, p, true, false);
  assert.equal((gauge.match(/psi on separate/g) || []).length, 6);
  assert.doesNotMatch(gauge, /top-off|40,000|rpm|43,620/);
  assert.match(warranty(1, state, p, false, true), /40,000 mi/);
  assert.doesNotMatch(warranty(1, state, p, false, true), /psi/);
  assert.doesNotMatch(warranty(3, state, p, true, false), /oil and filter|trip/);
  const reset = summary(weeks, records(["oil"]));
  assert.equal(selection(0, reset, p).length, 0);
  assert.doesNotMatch(note(0, reset, p, true), /right rear/);
});
test("A calendar file is a local day reminder with no invitation or meeting", () => {
  const result = reminder(2, new Date(2026, 11, 31, 16));
  assert.match(result, /DTSTART;VALUE=DATE:20261231/);
  assert.match(result, /DTEND;VALUE=DATE:20270101/);
  assert.doesNotMatch(result, /ATTENDEE|ORGANIZER|METHOD:REQUEST|LOCATION|mailto/);
  assert.ok(result.split("\r\n").every((row) => row.length <= 75));
});
