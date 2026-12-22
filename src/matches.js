// Pure local planner. All shops, availability and fit examples are invented.
const Resources = (() => {
  const book = typeof module !== "undefined" ? require("./memory-data.js") : VanBook;
  const topics = ["Tires", "Pump", "Engine", "Oil"];
  const shops = [
    { name: "Bay A", role: "Quick service", can: [0, 3], fit: null, detour: 2, day: 1 },
    { name: "Bay B", role: "High-roof tire shop", can: [0], fit: true, detour: 5, day: 1 },
    { name: "Bay C", role: "Chassis diagnostics", can: [1, 2, 3], fit: true, detour: 9, day: 2 },
    { name: "Bay D", role: "Full-service truck shop", can: [0, 1, 2, 3], fit: true, detour: 3, day: 4 },
  ];
  const guides = [
    ["NHTSA tire guide", "https://www.nhtsa.gov/vehicle-safety/tires"],
    ["Find a Mopar dealer", "https://www.mopar.com/en-us/service-maintenance/find-dealer.html"],
    ["NHTSA recall lookup", "https://www.nhtsa.gov/recalls"],
    ["Ram owner’s manual", "https://www.mopar.com/en-us/care/owners-manual.html"],
  ];
  const jobs = ["Tire inspection", "Steering pressure test", "Engine load review", "Oil service review"];
  const prompts = [
    "Can you check the right rear tire and confirm where the pressure change is coming from?",
    "Can you repeat the pressure test and compare it with the correct procedure and specifications?",
    "Can you review the change in engine load and tell me what else to record for a fair comparison?",
    "Can you check the correct service schedule against my last oil change and upcoming mileage?",
  ];
  function plan(topic, days, bays = shops) {
    if (!Number.isInteger(days) || days < 1 || !topics[topic]) throw Error("Invalid planning window");
    const ranked = bays.map((bay) => {
      const reasons = [];
      if (!bay.can.includes(topic)) reasons.push("Service unavailable");
      if (bay.fit !== true) reasons.push(bay.fit === false ? "Van won’t fit" : "Confirm bay height");
      if (!Number.isSafeInteger(bay.day) || bay.day < 1) reasons.push("Time unknown");
      else if (bay.day >= days) reasons.push(bay.day === days ? "Departure day" : "Too late");
      return { ...bay, reasons };
    });
    const fits = ranked
      .filter((b) => !b.reasons.length)
      .sort((a, b) => a.detour - b.detour || a.day - b.day);
    return { ranked, match: fits[0] || null, guide: guides[topic], job: jobs[topic] };
  }
  function selection(topic, s, p) {
    switch (topic) {
      case 0:
        return s.air.map(
          (e) =>
            e.date +
            " | " +
            book.names[e.wheel] +
            " | " +
            book.weeks[e.week].coldPsi[e.wheel] +
            " psi cold before air",
        );
      case 1:
        return s.pump.map((w) => w.date + " | " + w.pumpPsi + " psi on separate shop gauge");
      case 2:
        return [...s.before, ...s.after].map(
          (w) =>
            w.date +
            " | " +
            w.climb.loadPct +
            "% load at " +
            w.climb.mph +
            " mph | " +
            w.climb.rpm +
            " rpm | " +
            w.climb.coolantF +
            " F",
        );
      case 3:
        return [
          ...s.oils.map((e) => e.date + " | oil and filter | " + book.fmt(e.mi) + " mi"),
          "Proposed trip | " + p.tripMiles + " mi | projected odometer " + book.fmt(p.finish) + " mi",
        ];
      default:
        throw Error("Unknown topic");
    }
  }
  function note(topic, s, p, include) {
    const rows = selection(topic, s, p);
    const ask =
      topic === 0 && !rows.length
        ? "What tire records would help you assess a pressure change?"
        : prompts[topic];
    const lead =
      "Nebi Garage | Simulated " +
      jobs[topic].toLowerCase() +
      " request\n\nHi, can your shop accommodate a high-roof ProMaster camper? " +
      ask;
    const suffix = [
      "Cold readings before top-offs after the latest oil change. Cause unknown.",
      "Only spot checks are available. No diagnosis.",
      "First and last four recorded climbs. Gear, cargo and weather are unknown.",
      "Fictional service receipts and planned mileage.",
    ][topic];
    return (
      lead +
      (include && rows.length ? "\n\n" + suffix + "\n" + rows.join("\n") : "") +
      "\n\nPlease confirm timing and cost before any work. Thanks!"
    );
  }
  function warranty(topic, s, p, include, receipts) {
    const rows = selection(topic, s, p);
    // A separate recipient and explicit field allowlist. Omit future travel.
    const evidence = topic === 3 ? [] : rows;
    const service = s.oils.map((e) => e.date + " | oil and filter | " + book.fmt(e.mi) + " mi");
    return [
      "Nebi Garage | Simulated warranty inquiry | " + jobs[topic],
      "Hello, I’d like to check the process for " +
        (topic >= 2 ? "an " : "a ") +
        jobs[topic].toLowerCase() +
        " on a ProMaster camper. Can you confirm whether the plan covers diagnosis or repair, which shops are eligible and what needs authorization before any work?",
      ...(receipts ? ["Sample service entries\n" + service.join("\n")] : []),
      ...(include && evidence.length
        ? ["Selected sample observations only. Cause unknown.\n" + evidence.join("\n")]
        : []),
      "Please confirm receipt, provide a reference number and tell me how to supply any required documents securely. This inquiry does not authorize work or charges.",
    ].join("\n\n");
  }
  function reminder(topic, now = new Date()) {
    const date = (d) =>
      [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("");
    const stamp = now.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Nebi Garage//Workshop//EN",
      "BEGIN:VEVENT",
      "UID:nebi-demo-" + topic + "-" + date(now) + "@kettlerunner.github.io",
      "DTSTAMP:" + stamp,
      "DTSTART;VALUE=DATE:" + date(now),
      "DTEND;VALUE=DATE:" + date(next),
      "SUMMARY:Nebi demo - review " + jobs[topic].toLowerCase(),
      "DESCRIPTION:Sample reminder only. No appointment or message.",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
  }
  return { topics, shops, plan, selection, note, warranty, reminder };
})();
if (typeof module !== "undefined") module.exports = Resources;
