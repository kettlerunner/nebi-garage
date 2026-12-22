(() => {
  const profiles = [
    {
      badge: "Before buying  /  Ram TPMS",
      title: "No verified readings",
      desc: "Ram documents four tire pressure sensors. The dashboard can warn about low pressure. We still need to see which readings reach the Pi. Try a sample reply above.",
    },
    {
      badge: "Simulated  /  Standard OBD",
      title: "Start with the engine",
      desc: "This example lists RPM, load, coolant and module voltage. That gives us a reason to try a cold start and compare hills. The standard fields here give us no tire pressures.",
      path: "obd",
      data: "41 00 BF BE 80 03\n41 20 00 03 A0 01\n41 40 D4 80 00 00",
    },
    {
      badge: "Simulated  /  BB-LD3IC-S",
      title: "A warning can’t plot a trend",
      desc: "This example includes tire status (27). It could tell us there’s a warning. The individual pressure field (28) is missing, so the tire chart stays empty.",
      path: "gateway",
      data: "01 01 A0 09 00 01 02 04 07 08 09 0D 27 FE",
    },
    {
      badge: "Simulated  /  BB-LD3IC-S",
      title: "Now we can test four wheels",
      desc: "This example adds field 28. Next we’d match the four wheel positions to gauge readings and check when each value refreshes. We still have no actual PSI samples.",
      path: "gateway",
      data: "01 01 A0 0A 00 01 02 04 07 08 09 0D 27 28 27",
    },
  ];
  const by = (id) => document.getElementById(id);
  const choices = [...document.querySelectorAll(".switch button")];
  const format = {
    listed: "Listed",
    absent: "Not listed",
    unknown: "Unchecked",
    outside: "Other path",
    subfield: "Check bits",
    pending: "Untested",
    separate: "Separate source",
  };
  const experiments = SignalBook.experimentNames;
  const groups = [...new Set(SignalBook.fields.map((r) => r.group))];
  for (const g of groups) by("group").add(new Option(g, g));
  const node = (tag, txt, cls = "") => {
    const n = document.createElement(tag);
    n.textContent = txt;
    n.className = cls;
    return n;
  };
  let selected = 0,
    report;
  function renderRows() {
    const rows = by("rows");
    rows.replaceChildren();
    const active = profiles[selected].path;
    by("result").textContent = report ? "Example result" : "Evidence";
    for (const g of groups) {
      if (by("group").value && by("group").value !== g) continue;
      rows.append(node("h3", g));
      for (const f of (report?.rows || SignalBook.fields).filter((r) => r.group === g)) {
        const state = !f.obd && !f.gateway ? "separate" : f.state || "pending";
        const line = node("div", "", "line");
        line.append(node("strong", f.name));
        for (const method of ["obd", "gateway"]) {
          const id = node(
            "span",
            f[method] || "",
            "id" + (active === method && f[method] ? " selected" : ""),
          );
          id.prepend(node("span", method === "obd" ? "Mode 01 " : "Gateway ", "key"));
          if (!f[method]) id.append(node("span", "None", "missing"));
          line.append(id);
        }
        line.append(node("b", format[state], "state " + state), node("p", f.note));
        rows.append(line);
      }
    }
  }
  function show(index) {
    selected = index;
    const p = profiles[index];
    report = p.path ? SignalBook.inspect(p.path, p.data) : null;
    choices.forEach((b, i) => b.setAttribute("aria-pressed", i === index));
    for (const prop of ["badge", "title", "desc"]) by(prop).textContent = p[prop];
    by("evidence").hidden = !report;
    by("evidence").open = false;
    by("reply").textContent = p.data || "";
    by("extra").textContent = report
      ? report.advertised.length + " identifiers listed. No measured values."
      : "";
    by("checks").replaceChildren();
    for (const [i, name] of experiments.entries()) {
      const row = node("div", "", "check");
      const supported = report?.experiments[name];
      row.append(
        node("span", "0" + (i + 1), "num"),
        node("strong", name),
        node(
          "b",
          !report ? "Awaiting scan" : supported ? "Sample fields only" : "Missing field",
          supported ? "listed" : "",
        ),
      );
      by("checks").append(row);
    }
    by("hint").textContent = report
      ? "Example only. Check units, timing and freshness on the van."
      : "No hardware required. The three examples use invented replies.";
    renderRows();
  }
  by("group").onchange = renderRows;
  choices.forEach((btn, i) => (btn.onclick = () => show(i)));
  show(0);
})();
