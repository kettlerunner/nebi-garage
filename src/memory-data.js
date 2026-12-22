// One independent, fictional van history. Values illustrate comparisons, never specifications.
const VanBook = (() => {
  const names = ["Left front", "Right front", "Left rear", "Right rear"];
  const d = (n) => new Date(Date.UTC(2026, 6, 1 + 7 * n)).toISOString().slice(0, 10);
  const fmt = (n) => n.toLocaleString("en-US");
  const label = (date) =>
    new Date(date + "T12:00:00Z").toLocaleDateString("en-US", {
      timeZone: "UTC",
      month: "short",
      day: "numeric",
    });
  const miles = [
    36000, 36212, 36750, 36942, 37408, 38095, 38516, 39126, 39504, 40000, 40144, 40405, 40580, 40912,
    41148, 41223, 41609, 41874, 42160, 42331, 42420, 42500, 42894, 43102, 43620,
  ];
  const psi = [
    [
      61, 61, 60.5, 61, 61.5, 61, 60.5, 61, 61.5, 61, 60.5, 61, 61, 60.5, 61, 61.5, 61, 61, 60.5, 61, 61,
      61.5, 61, 60.5, 61,
    ],
    [
      61, 61.5, 61, 61.5, 61, 60.5, 61, 61.5, 61, 61, 61, 61.5, 60.5, 61, 61.5, 61, 60.5, 61, 61, 61.5,
      61, 60.5, 61, 61, 61.5,
    ],
    [
      75, 74.5, 75, 75, 74.5, 75.5, 75, 74.5, 75, 75.5, 75, 74.5, 75.5, 75, 75, 74.5, 75, 75.5, 75, 74.5,
      75, 75, 74.5, 75.5, 75,
    ],
    [
      75, 75, 74.5, 75.5, 75, 74.5, 75, 75, 74.5, 75, 74, 72, 70, 75, 74, 73, 71, 69, 75, 74, 72, 71, 69,
      75, 73,
    ],
  ];
  const load = [
    51,
    49,
    52,
    50,
    51,
    53,
    50,
    null,
    52,
    53,
    52,
    55,
    53,
    56,
    55,
    57,
    60,
    58,
    59,
    61,
    59,
    63,
    62,
    64,
    65,
  ];
  const rpm = [
    2180,
    2140,
    2190,
    2170,
    2180,
    2200,
    2160,
    null,
    2180,
    2180,
    2170,
    2180,
    2180,
    2200,
    2190,
    2170,
    2180,
    2190,
    2160,
    2170,
    2210,
    2190,
    2180,
    2180,
    2190,
  ];
  const coolant = [
    193,
    192,
    196,
    194,
    193,
    197,
    191,
    null,
    197,
    197,
    196,
    198,
    201,
    198,
    199,
    200,
    198,
    202,
    201,
    199,
    202,
    201,
    203,
    199,
    202,
  ];
  const pressure = { 0: 840, 4: 855, 9: 820, 13: 795, 19: 760, 24: 745 };
  const weeks = miles.map((mi, i) => ({
    id: "W" + String(i + 1).padStart(2, "0"),
    date: d(i),
    mi,
    coldPsi: psi.map((t) => t[i]),
    climb: load[i] === null ? null : { loadPct: load[i], rpm: rpm[i], coolantF: coolant[i], mph: 50 },
    pumpPsi: pressure[i] ?? null,
  }));
  const source = {
    tires:
      "Four external sensors, cold readings before any air was added. Wheel positions fixed for this example.",
    pump: "Separate shop gauge on the steering pump circuit. Six spot checks under the same simulated test conditions.",
    engine:
      "Simulated engine computer readings on one climb at 50 mph. Cargo, weather and gear are unknown.",
    oil: "Fictional oil and filter receipts with odometer readings. Service timing belongs to this example only.",
    air: "Owner log. Air added after the cold reading. No repair or diagnosis recorded.",
  };
  const entry = (week, type, extra = {}) => ({
    id: type.toUpperCase() + "-" + weeks[week].id,
    weekId: weeks[week].id,
    week,
    date: d(week),
    mi: miles[week],
    type,
    ...extra,
  });
  const original = [
    entry(0, "oil"),
    entry(9, "oil"),
    ...[12, 17, 22].map((i) => entry(i, "air", { wheel: 3 })),
  ];
  const options = {
    oil: entry(24, "oil", { trial: true }),
    air: entry(24, "air", { trial: true, wheel: 3 }),
  };
  function records(extra = []) {
    return [
      ...original,
      ...Object.keys(options)
        .filter((k) => extra.includes(k))
        .map((k) => options[k]),
    ].sort((a, b) => a.week - b.week);
  }
  function summary(rows, events) {
    const last = rows.at(-1),
      oils = events.filter((e) => e.type === "oil");
    const oil = oils.at(-1),
      age = oil ? last.mi - oil.mi : null;
    const air = events.filter((e) => e.type === "air" && oil && e.week > oil.week);
    const groups = names
      .map((wheel, i) => ({ wheel, i, list: air.filter((e) => e.wheel === i) }))
      .sort((a, b) => b.list.length - a.list.length);
    const pump = rows.filter((w) => Number.isFinite(w.pumpPsi));
    const engine = rows.filter((w) => w.climb);
    const avg = (sample) => sample.reduce((n, r) => n + r.climb.loadPct, 0) / sample.length;
    const before = engine.slice(0, 4),
      after = engine.slice(-4);
    return {
      last,
      oil,
      oils,
      age,
      air,
      groups,
      pump,
      engine,
      before,
      after,
      change: pump.length < 2 ? null : pump.at(-1).pumpPsi - pump[0].pumpPsi,
      delta: engine.length < 8 ? null : avg(after) - avg(before),
      avgStart: avg(before),
      avgEnd: avg(after),
    };
  }
  // A forward comparison against the previous logged interval, never a maintenance rule.
  function project(book, tripMiles) {
    if (!Number.isSafeInteger(tripMiles) || tripMiles < 0 || book.oils.length < 2) return null;
    const previous = book.oil.mi - book.oils.at(-2).mi;
    return {
      previous,
      tripMiles,
      reach: previous - book.age,
      atEnd: book.age + tripMiles,
      finish: book.last.mi + tripMiles,
    };
  }
  function exportBook(extras) {
    return {
      simulated: true,
      vehicle: "Nebi demo",
      units: "miles, psi, percent, rpm, degrees F, mph",
      source,
      weeks,
      events: records(extras),
    };
  }
  return { names, weeks, source, entry, options, project, records, summary, exportBook, label, fmt };
})();
if (typeof module !== "undefined") module.exports = VanBook;
