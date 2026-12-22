const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { spawnSync } = require("node:child_process");
const { inspect, fields } = require("../src/signals.js");
const state = (r, name) => r.rows.find((f) => f.name === name).state;
const mask = "41 00 BF BE 80 03\n41 20 00 03 A0 01\n41 40 D4 80 00 00";
const noPSI = "01 01 A0 09 00 01 02 04 07 08 09 0D 27 FE";
const withPSI = "01 01 A0 0A 00 01 02 04 07 08 09 0D 27 28 27";
test("The same byte can mean two different things", () => {
  const obd = inspect("obd", "41 00 10 00 00 00");
  const gw = inspect("gateway", "01 01 A0 01 04 A7");
  assert.equal(state(obd, "Calculated engine load"), "listed");
  assert.equal(state(obd, "Fuel level"), "absent");
  assert.equal(state(gw, "Calculated engine load"), "outside");
  assert.equal(state(gw, "Fuel level"), "listed");
  assert.equal(state(gw, "Steering pump pressure"), "outside");
  assert.equal(state(obd, "Engine oil pressure"), "outside");
  assert.equal(new Set(fields.map((f) => f.name)).size, fields.length);
});
test("A missing follow-up block is unknown. A continuation bit is never a reading.", () => {
  let r = inspect("obd", "41 00 80 10 00 01");
  assert.equal(r.nextBlock, "20");
  assert.deepEqual(r.advertised, ["01", "0C"]);
  assert.equal(state(r, "Misfire monitor"), "subfield");
  assert.equal(state(r, "Fuel level"), "unknown");
  assert.equal(state(r, "Coolant temperature"), "absent");
  assert.equal(state(r, "Individual tire pressures"), "outside");
  assert.equal(state(inspect("obd", "41 00 80 10 00 00"), "Fuel level"), "absent");
  assert.deepEqual(inspect("obd", "41 00 40 00 00 00").unmapped, ["02"]);
});
test("Standard example has fields for two experiments but no verified readings", () => {
  const r = inspect("obd", mask.toLowerCase().replaceAll("\n", "\r\n"));
  assert.equal(state(r, "Control module voltage"), "listed");
  assert.equal(state(r, "Battery voltage"), "outside");
  assert.equal(r.nextBlock, null);
  assert.deepEqual(Object.values(r.experiments), [true, true, false]);
  assert.equal(state(r, "Engine oil temperature"), "absent");
});
test("Odometer in the sixth support block stays distinct from distance since clear", () => {
  const r = inspect(
    "obd",
    ["00", "20", "40", "60", "80"].map((n) => "41 " + n + " 00 00 00 01").join("\n") +
      "\n41 A0 04 00 00 00",
  );
  assert.deepEqual(r.advertised, ["A6"]);
  assert.equal(state(r, "Odometer"), "listed");
  assert.equal(state(r, "Distance since codes cleared"), "absent");
});
test("Only the PSI identifier opens the wheel verification step", () => {
  assert.equal(state(inspect("gateway", noPSI), "Tire pressure warning"), "listed");
  assert.equal(state(inspect("gateway", noPSI), "Individual tire pressures"), "absent");
  assert.deepEqual(Object.values(inspect("gateway", noPSI).experiments), [true, false, false]);
  assert.deepEqual(Object.values(inspect("gateway", withPSI).experiments), [true, false, true]);
  const only = inspect("gateway", "01 01 A0 01 28 CB");
  assert.equal(state(only, "Tire pressure warning"), "absent");
  assert.equal(state(only, "Individual tire pressures"), "listed");
});
test("Published gateway support example maps ID zero to speed", () => {
  const r = inspect("gateway", "01 01 A0 06 00 02 03 08 09 11 CF");
  assert.equal(state(r, "Road speed"), "listed");
  assert.equal(state(r, "Engine speed"), "absent");
  assert.equal(state(r, "Fuel system monitor"), "listed");
});
test("Reject framing, length, checksum, order, duplicates, extra modules and non-support replies", () => {
  for (const s of [
    "",
    "41 00 01",
    "41 00 aa bb cc 0z",
    "41 20 10 00 00 00",
    "41 00 00 00 00 00\n41 20 FF 00 00 00",
    mask + "\n" + mask,
    "7E8 06 41 00 00 00 00 01",
    "41 0C 12 34",
    "41 00 00 00 00 01\n41 40 00 00 00 01",
  ])
    assert.throws(() => inspect("obd", s));
  for (const s of [
    noPSI + "\n" + noPSI,
    noPSI.slice(0, -3),
    noPSI.slice(0, -2) + "01",
    "01 01 A0 02 04 04 AC",
    "01 01 A1 00 A3",
    "01 01 20 00 22",
  ])
    assert.throws(() => inspect("gateway", s));
  assert.throws(() => inspect("other", mask));
});
test("CLI returns no source payload or personal data on success or failure", () => {
  const run = (input) =>
    spawnSync(process.execPath, ["tools/inspect.cjs", "obd"], { input, encoding: "utf8" });
  const ok = run(mask);
  assert.equal(ok.status, 0);
  assert.equal(JSON.parse(ok.stdout).fieldSetsListed["Startup replay"], true);
  const bad = run("private text");
  assert.equal(bad.status, 1);
  assert.equal(bad.stdout, "");
  assert.doesNotMatch(bad.stderr, /private text/);
});
test("Page uses the same decoder and makes no uploads or device connections", () => {
  const html = fs.readFileSync("docs/connection/index.html", "utf8");
  for (const f of ["signals.js", "connection.js", "connection.css"])
    assert.ok(html.includes(fs.readFileSync("src/" + f, "utf8")));
  assert.doesNotMatch(
    html,
    /\{\{\w+\}\}|<script[^>]*\bsrc=|(?:src|action)=["']https?:|fetch\(|XMLHttpRequest|WebSocket\(|sendBeacon|mailto:|navigator\.|<input|<form/i,
  );
  assert.match(html, /SIL OPEN FONT LICENSE/);
});
