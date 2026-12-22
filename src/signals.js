// Offline inventory only. No transport, device access or commands. Sources in CONNECTION.md.
const SignalBook = (() => {
  // ID namespaces are intentionally independent. Only combine like measurements.
  const groups = {
    Engine: [
      ["Engine speed", "0C", "01", "RPM during a start or a climb"],
      ["Road speed", "0D", "00", "Compare runs at similar speed"],
      ["Calculated engine load", "04", null, "Compare effort on a familiar hill"],
      ["Throttle position", "11", "02", "Throttle opening, distinct from pedal travel"],
      ["Accelerator position D", "49", null, "One pedal channel"],
      ["Manifold pressure", "0B", null, "Absolute intake pressure"],
      ["Intake air temperature", "0F", null, "Air entering the engine"],
      ["Airflow", "10", null, "Only if the controller reports mass airflow"],
      ["Ignition timing", "0E", null, "Timing advance"],
      ["Engine run time", "1F", "2B", "Seconds since start"],
      ["Absolute load", "43", null, "Different scale from calculated load"],
      ["Driver demand torque", "61", null, "Percentage of reference torque"],
      ["Actual engine torque", "62", null, "Controller estimate as a percentage"],
      ["Reference torque", "63", null, "Reference in newton metres"],
      ["Transmission gear", "A4", null, "Check what the controller actually returns"],
    ],
    "Heat & pressure": [
      ["Coolant temperature", "05", "07", "Compare warm-up time after similar starts"],
      [
        "Transmission fluid temperature",
        null,
        "25",
        "ProMasters Only lists a gauge for this generation. Check enhanced access.",
      ],
      [
        "Engine oil pressure",
        null,
        null,
        "ProMasters Only lists a gauge. Needs a verified Ram data path.",
      ],
      ["Engine oil temperature", "5C", "29", "Compare with coolant during warm-up."],
      [
        "Steering pump pressure",
        null,
        null,
        "Requires a separate measurement, such as a shop gauge test.",
      ],
      ["Ambient temperature", "46", "1C", "Outdoor conditions for comparisons"],
      ["Barometric pressure", "33", "2A", "Atmospheric pressure"],
    ],
    Tires: [
      ["Tire pressure warning", null, "27", "Status alone cannot supply a PSI history."],
      [
        "Individual tire pressures",
        null,
        "28",
        "Verify each position and refresh time against a gauge.",
      ],
    ],
    Fuel: [
      ["Fuel level", "2F", "04", "Level reported by the vehicle"],
      ["Fuel rate", "5E", "0C", "Consumption per hour"],
      ["Fuel pressure", "0A", null, "Fuel system only"],
      ["Fuel rail pressure", "23", null, "High-pressure rail, if equipped"],
      ["Short trim · bank 1", "06", null, "Immediate fuel correction"],
      ["Long trim · bank 1", "07", null, "Learned fuel correction"],
      ["Short trim · bank 2", "08", null, "Immediate fuel correction"],
      ["Long trim · bank 2", "09", null, "Learned fuel correction"],
      ["Fuel system status", "03", null, "Open or closed loop"],
      ["Commanded equivalence ratio", "44", null, "Fuel mixture target"],
      ["Trip fuel used", null, "23", "Check reset behavior first"],
      ["Fuel economy", null, "2C", "Gateway MPG, verify averaging period"],
    ],
    "Electrical & service": [
      ["Control module voltage", "42", null, "Voltage seen by the responding controller"],
      ["Battery voltage", null, "0D", "Gateway field. Verify the measurement point."],
      ["Odometer", "A6", "03", "Check units and compare with the dash"],
      ["Trip distance", null, "22", "Check reset behavior first"],
      ["Oil life remaining", null, "26", "An estimate cannot document a service visit."],
      ["Oil change record", null, null, "Add the invoice or owner entry with date and mileage."],
      ["Check engine lamp", "01", "09", "Generic status also contains code count and readiness"],
      ["Readiness this drive", "41", null, "Monitor completion, not individual misfire counts"],
      ["Distance since codes cleared", "31", "24", "This is a distance, not the odometer."],
      ["Warm-ups since clear", "30", null, "Warm-up cycle count"],
      ["Ignition status", null, "08", "Confirm behavior on shutdown"],
      ["Brake switch", null, "1B", "No brake pressure or braking force"],
      ["Seat belt switch", null, "0F", "Verify model coverage"],
      ["Power takeoff status", null, "0E", "Equipment dependent"],
    ],
    Monitors: [
      "Misfire",
      "Fuel system",
      "Comprehensive components",
      "Catalyst",
      "Heated catalyst",
      "Evaporative system",
      "Secondary air",
      "A/C refrigerant",
      "Oxygen sensor",
      "Oxygen sensor heater",
      "EGR",
    ].map((name, i) => [
      name + " monitor",
      "01",
      (16 + i).toString(16).toUpperCase(),
      "Check individual monitor availability bits inside PID 01.",
    ]),
  };
  const fields = Object.entries(groups).flatMap(([group, rows]) =>
    rows.map(([name, obd, gateway, note]) => ({ group, name, obd, gateway, note })),
  );
  const hex = (n) => n.toString(16).toUpperCase().padStart(2, "0");
  function bytes(line) {
    if (!/^[a-f0-9]{2}(?:[ \t]+[a-f0-9]{2})+$/i.test(line))
      throw Error("Expected space-separated hex bytes without headers.");
    return line.split(/[ \t]+/).map((v) => parseInt(v, 16));
  }
  const required = {
    "Startup replay": [["Engine speed"], ["Control module voltage", "Battery voltage"]],
    "Climb comparison": [
      ["Road speed"],
      ["Calculated engine load"],
      ["Engine speed"],
      ["Coolant temperature"],
    ],
    "Four-wheel history": [["Individual tire pressures"]],
  };
  function inspect(path, text) {
    if (!["obd", "gateway"].includes(path)) throw Error("Choose obd or gateway.");
    if (typeof text !== "string" || !text.trim() || text.length > 2048)
      throw Error("Missing or oversized reply.");
    const lines = text
      .trim()
      .split(/\r?\n/)
      .map((l) => bytes(l.trim()));
    const ids = new Set();
    let next = null;
    if (path === "obd") {
      next = 0;
      for (const [mode, base, ...mask] of lines) {
        if (mode !== 0x41 || base !== next || mask.length !== 4)
          throw Error("Use one controller. Supply successive support replies beginning with 41 00.");
        for (let offset = 0; offset < 31; offset++) {
          if (mask[offset >> 3] & (128 >> offset % 8)) ids.add(hex(base + offset + 1));
        }
        next = mask[3] & 1 && base < 224 ? base + 32 : null;
      }
    } else {
      const [frame] = lines;
      const [start, control, opcode, len] = frame;
      if (
        lines.length !== 1 ||
        start !== 1 ||
        control !== 1 ||
        opcode !== 160 ||
        frame.length !== 5 + len
      )
        throw Error("Expected one complete Gen 3 A0 support reply.");
      if ((frame.slice(0, -1).reduce((a, b) => a + b, 0) & 255) !== frame.at(-1))
        throw Error("Checksum mismatch.");
      for (const id of frame.slice(4, -1)) ids.add(hex(id));
      if (ids.size !== len) throw Error("Repeated parameter ID.");
    }
    const rows = fields.map((f) => {
      const id = f[path];
      let state = "outside";
      if (id !== null) {
        if (next !== null && parseInt(id, 16) > next) state = "unknown";
        else if (!ids.has(id)) state = "absent";
        else if (path === "obd" && f.group === "Monitors") state = "subfield";
        else state = "listed";
      }
      return { ...f, state };
    });
    const known = new Set(fields.map((f) => f[path]));
    const has = (name) => rows.some((f) => f.name === name && f.state === "listed");
    const experiments = Object.fromEntries(
      Object.entries(required).map(([name, sets]) => [name, sets.every((options) => options.some(has))]),
    );
    return {
      path,
      nextBlock: next === null ? null : hex(next),
      advertised: [...ids],
      unmapped: [...ids].filter((id) => !known.has(id)),
      rows,
      experiments,
    };
  }
  return { fields, inspect, experimentNames: Object.keys(required) };
})();
if (typeof module !== "undefined") module.exports = SignalBook;
