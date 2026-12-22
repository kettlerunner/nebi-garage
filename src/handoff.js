function makeHandoff(getSummary, select) {
  const $ = (id) => document.getElementById(id);
  let topic = 0,
    insurer = false;
  const projection = () => VanBook.project(getSummary(), Number($("trip").value));
  const save = (name, mime, body) => {
    const a = document.createElement("a");
    const url = URL.createObjectURL(new Blob([body], { type: mime }));
    a.href = url;
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  function match(t) {
    topic = t;
    $("job").selectedIndex = t;
    const s = getSummary(),
      p = projection();
    const days = Number($("leave").value),
      { match, ranked, job, guide } = Resources.plan(t, days);
    const text = [
      s.air.length
        ? s.air.length +
          " right rear top-offs after the last oil change. Check the cold readings and confirm the wheel position."
        : "No top-offs logged after the latest service. Review older entries separately.",
      s.pump.length +
        " shop tests. Confirm the shop can reproduce the pressure test and has the correct gauge.",
      "Compare the first and last four climbs. Ask what cargo, weather and gear data the shop would want next.",
      "Your planned " +
        VanBook.fmt(p.tripMiles) +
        " miles would " +
        (p.atEnd > p.previous ? "exceed" : p.atEnd === p.previous ? "match" : "fall short of") +
        " your last oil interval. Check the schedule for your model year.",
    ];
    $("jobtitle").textContent = job;
    $("guide").href = guide[1];
    $("guide").textContent = guide[0] + " ↗";
    $("need").textContent = text[t];
    $("choice").innerHTML = match
      ? "<h3>" +
        match.name +
        " fits the plan.</h3><p>" +
        match.role +
        " · " +
        match.detour +
        " mi extra · " +
        (days - match.day) +
        " " +
        (days - match.day === 1 ? "day" : "days") +
        " before departure</p>"
      : "<h3>No simulated match in time.</h3><p>Check more shops or change the departure window.</p>";
    $("options").innerHTML = ranked
      .map(
        (b) =>
          '<div class="bay ' +
          (b === match ? "chosen" : "") +
          '"><div><b>' +
          b.name +
          " · " +
          b.role +
          "</b><small>Day " +
          b.day +
          " · " +
          b.detour +
          " mi extra</small></div><strong>" +
          (b === match ? "✓ Best fit" : b.reasons.join(" · ") || "Longer detour") +
          "</strong></div>",
      )
      .join("");
  }
  function draft() {
    const s = getSummary(),
      p = projection(),
      n = Resources.selection(topic, s, p).length;
    const possible = n > 0 && !(insurer && topic === 3);
    $("include").parentElement.hidden = !possible;
    $("permit").textContent =
      "Include " +
      n +
      " selected " +
      ["tire", "gauge", "climb", "service and trip"][topic] +
      " " +
      (n === 1 ? "entry" : "entries");
    const include = possible && $("include").checked;
    $("drafttext").textContent = insurer
      ? Resources.warranty(topic, s, p, include, $("receipts").checked)
      : Resources.note(topic, s, p, include);
  }
  function preview(isWarranty) {
    insurer = isWarranty;
    $("letterTitle").textContent = insurer ? "Warranty request" : "Shop email preview";
    $("coverage").hidden = !insurer;
    $("include").checked = $("receipts").checked = false;
    draft();
    $("letter").showModal();
  }
  $("align").onclick = () => {
    $("matchtitle").scrollIntoView({ block: "start" });
    $("matchtitle").focus({ preventScroll: true });
  };
  $("job").onchange = (e) => select(e.target.selectedIndex);
  $("leave").onchange = () => match(topic);
  $("include").onchange = $("receipts").onchange = draft;
  $("preview").onclick = () => preview(false);
  $("warranty").onclick = () => preview(true);
  $("close").onclick = () => $("letter").close();
  $("letterfile").onclick = () =>
    save(
      "nebi-simulated-" + (insurer ? "warranty" : "shop") + ".txt",
      "text/plain;charset=utf-8",
      $("drafttext").textContent,
    );
  $("cal").onclick = () =>
    save("nebi-sample-reminder.ics", "text/calendar;charset=utf-8", Resources.reminder(topic));
  return match;
}
