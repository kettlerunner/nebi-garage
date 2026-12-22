(() => {
  const { weeks, source, names, options, records, summary, fmt, label, exportBook } = VanBook;
  const $ = (id) => document.getElementById(id),
    icon = (name) => '<svg class="ic" aria-hidden="true"><use href="#' + name + '"/></svg>';
  const post = location.hash === "#post" && innerWidth === 864;
  document.body.classList.toggle("post", post);
  const key = "nebi-garage:memory-demo:v1";
  let extras = [],
    persistent = false;
  if (!post)
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) extras = Object.keys(options).filter((k) => saved.includes(k));
      persistent = true;
    } catch {}
  const topics = ["Tires", "Pump", "Engine", "Oil"];
  const colors = ["#ffbe6b", "#87daf8", "#cef78a", "#e1b4ff"];
  const smallDate = (week) => label(weeks[week].date),
    eventDate = (e) => label(e.date);
  const range = (arr) => eventDate(arr[0]) + " to " + eventDate(arr.at(-1));

  const diff = (n) => (n > 0 ? "+" : "") + fmt(n);
  let index = 24,
    topic = 0,
    filter = "All",
    events,
    s;
  const at = (i) => events.filter((e) => e.week === i);
  const entryText = (e) =>
    (e.type === "oil" ? "Oil & filter changed" : names[e.wheel] + " air added") +
    (e.trial ? " · Trial" : "");
  $("total").textContent = fmt(weeks.at(-1).mi - weeks[0].mi) + " miles";
  $("questions").innerHTML = topics
    .map((t, i) => '<button data-topic="' + i + '">' + t + "</button>")
    .join("");
  $("dates").innerHTML = [0, 5, 9, 14, 18, 24]
    .map((i) => '<span style="left:' + (i / 24) * 100 + '%">' + smallDate(i) + "</span>")
    .join("");
  const x = (i) => i * 30;
  const matching = makeHandoff(()=>s, (t)=>ask(t));
  function draw() {
    const shape = (n, title, sub, unit, ic, svg, legend = "") =>
      '<div class="lane" style="--ink:' +
      colors[n] +
      '"><div class="key"><div>' +
      icon(ic) +
      title +
      '</div><b id="v' +
      n +
      '"></b> <span>' +
      unit +
      "</span><small>" +
      sub +
      '</small></div><div class="plot" data-i="' +
      n +
      '"><svg role="img" aria-label="' +
      title +
      " " +
      sub +
      ' over 24 weeks" viewBox="0 0 720 92" preserveAspectRatio="none">' +
      svg +
      '</svg><div class="needle"></div>' +
      legend +
      "</div></div>";
    const line = (a, y, c, fill = false, dash = "") => {
      const segs = [];
      let seg = [];
      a.forEach((v, i) => {
        if (v == null) {
          if (seg.length) segs.push(seg);
          seg = [];
        } else seg.push([x(i), y(v)]);
      });
      if (seg.length) segs.push(seg);
      return segs
        .map((points) => {
          const d = "M" + points.map((p) => p.join(",")).join("L");
          return (
            (fill
              ? '<path fill="' + c + '" opacity=".105" d="' + d + "V91H" + points[0][0] + 'Z"/>'
              : "") +
            '<path d="' +
            d +
            '" fill="none" stroke="' +
            c +
            '" stroke-width="' +
            (fill ? 2.9 : 1.45) +
            '" stroke-dasharray="' +
            dash +
            '" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
          );
        })
        .join("");
    };
    const tag = (i, y, txt, cl = "") =>
      '<span class="dot ' +
      cl +
      '" style="left:' +
      (i * 100) / 24 +
      "%;top:" +
      (9 + (y / 92) * 82) +
      '%">' +
      txt +
      "</span>";
    const ty = (v) => 19 - 10 * v;
    const tires = names
      .map((_, n) =>
        line(
          weeks.map((w) => w.coldPsi[n] - weeks[0].coldPsi[n]),
          ty,
          ["#a6e5ed", "#c3cae3", "#a4c8a6", colors[0]][n],
          n === 3,
          ["6 5", "2 4", "9 4", ""][n],
        ),
      )
      .join("");
    const air = events
      .filter((e) => e.type === "air")
      .map((e) =>
        tag(e.week, ty(weeks[e.week].coldPsi[e.wheel] - weeks[0].coldPsi[e.wheel]), "+", "air"),
      )
      .join("");
    const gaugeY = (v) => 23 + (860 - v) * 0.5;
    const gauge = s.pump
      .map(
        (w) =>
          '<line x1="' +
          x(weeks.indexOf(w)) +
          '" x2="' +
          x(weeks.indexOf(w)) +
          '" y1="91" y2="' +
          gaugeY(w.pumpPsi) +
          '" stroke="' +
          colors[1] +
          '" stroke-width="1.6" stroke-dasharray="3 3" opacity=".5"/>',
      )
      .join("");
    const dots = s.pump
      .map((w) => tag(weeks.indexOf(w), gaugeY(w.pumpPsi), "<b>" + w.pumpPsi + "</b>", "test"))
      .join("");
    const ey = (v) => 83 - 4.2 * (v - 48);
    const hill = line(
      weeks.map((w) => w.climb?.loadPct),
      ey,
      colors[2],
      true,
    );
    const ages = weeks.map(
      (w, i) => w.mi - events.filter((e) => e.type === "oil" && e.week <= i).at(-1).mi,
    );
    const oil = weeks
      .map(
        (w, i) =>
          '<rect x="' +
          (x(i) - 7) +
          '" width="14" y="' +
          (85 - ages[i] / 54) +
          '" height="' +
          (2 + ages[i] / 54) +
          '" rx="3" fill="' +
          colors[3] +
          '" opacity=".78"/>',
      )
      .join("");
    const services = s.oils.map((e) => tag(e.week, 80, icon("drop"), "service")).join("");
    $("lines").innerHTML =
      shape(0, "Tire pressure", "Right rear vs. first check", "psi", "tire", tires, air) +
      shape(1, "Steering pump", "Separate shop gauge", "psi", "gauge", gauge, dots) +
      shape(
        2,
        "Engine load",
        "Same climb at 50 mph",
        "%",
        "motor",
        hill,
        '<span class="gap" title="No reading on Aug 19"></span><span class="range">Range ' +
          Math.min(...s.engine.map((w) => w.climb.loadPct)) +
          " to " +
          Math.max(...s.engine.map((w) => w.climb.loadPct)) +
          "%</span>",
      ) +
      shape(3, "Since oil change", "Miles since oil & filter", "mi", "drop", oil, services);
    document.querySelectorAll(".plot").forEach((el) =>
      el.addEventListener("click", (e) => {
        const r = el.getBoundingClientRect();
        move(Math.round(((e.clientX - r.left) * 24) / r.width));
        ask(+el.dataset.i);
      }),
    );
  }
  function move(i) {
    index = Math.max(0, Math.min(24, i));
    const w = weeks[index],
      here = at(index);
    const age = w.mi - s.oils.filter((e) => e.week <= index).at(-1).mi;
    $("seek").value = index;
    $("seek").setAttribute("aria-valuetext", smallDate(index) + " at " + fmt(w.mi) + " miles");
    $("prev").disabled = index === 0;
    $("next").disabled = index === 24;
    $("when").innerHTML = smallDate(index) + " <span>·</span> " + fmt(w.mi) + " mi";
    $("lines").style.setProperty("--cursor", (index / 24) * 100 + "%");
    const psi = w.coldPsi[3] - weeks[0].coldPsi[3];
    const values = [
      diff(psi),
      w.pumpPsi == null ? "No test" : fmt(w.pumpPsi),
      w.climb?.loadPct ?? "No data",
      fmt(age),
    ];
    values.forEach((v, j) => {
      $("v" + j).textContent = v;
      $("v" + j).nextElementSibling.hidden = String(v).startsWith("No ");
    });
    $("reading").innerHTML =
      '<div class="dateline">' +
      eventDate(w) +
      " 2026 &nbsp; / &nbsp; " +
      fmt(w.mi) +
      " miles &nbsp; / &nbsp; " +
      w.id +
      "</div>" +
      "<h3>" +
      (here.length ? here.map(entryText).join(" · ") : "Weekly check") +
      "</h3>" +
      '<div class="wheels">' +
      w.coldPsi
        .map(
          (p, j) =>
            "<div>" +
            names[j] +
            "<b>" +
            p +
            ' psi</b><svg role="img" aria-label="' +
            names[j] +
            " over 24 weeks, range " +
            Math.min(...weeks.map((w) => w.coldPsi[j])) +
            " to " +
            Math.max(...weeks.map((w) => w.coldPsi[j])) +
            ' psi" viewBox="0 0 720 92" preserveAspectRatio="none"><path stroke="#ffbe6b" stroke-width="2" vector-effect="non-scaling-stroke" fill="none" d="M' +
            weeks
              .map((r, i) => x(i) + "," + (16 - (r.coldPsi[j] - weeks[0].coldPsi[j]) * 11))
              .join("L") +
            '"/><line x1="' +
            x(index) +
            '" x2="' +
            x(index) +
            '" y1="0" y2="92" stroke="#fff6dc" stroke-width="7"/></svg></div>',
        )
        .join("") +
      "</div>" +
      "<p><strong>Pump</strong> &nbsp;" +
      (w.pumpPsi == null ? "No shop test" : w.pumpPsi + " psi on a separate gauge") +
      "</p>" +
      "<p><strong>Climb</strong> &nbsp;" +
      (w.climb
        ? w.climb.loadPct + "% load · " + fmt(w.climb.rpm) + " rpm · " + w.climb.coolantF + " °F coolant"
        : "Engine readings missing") +
      "</p>" +
      "<p><strong>Oil</strong> &nbsp;" +
      fmt(age) +
      " miles since service</p>" +
      '<p class="fine">' +
      (here.length
        ? here.map((e) => e.id + " · " + source[e.type]).join("<br>")
        : "No service entry this week.") +
      "</p>";
    document
      .querySelectorAll("[data-week]")
      .forEach((el) => el.setAttribute("aria-pressed", Number(el.dataset.week) === index));
  }
  function ask(t) {
    topic = t;
    matching(topic);
    document
      .querySelectorAll("[data-topic]")
      .forEach((b, i) => b.setAttribute("aria-pressed", i === topic));
    const n = s.groups[0],
      a = s.pump[0],
      b = s.pump.at(-1);

    const list = [
      [
        "Which tire needed air since the last oil change?",
        n.list.length
          ? n.wheel + ". " + n.list.length + (n.list.length === 1 ? " time." : " times.")
          : "None logged since service.",
        "Oil changed " +
          eventDate(s.oil) +
          " at " +
          fmt(s.oil.mi) +
          " miles. " +
          (n.list.length
            ? "Air added " +
              n.list.map((e) => eventDate(e).replace(" ", "\u00a0")).join(", ") +
              ". Cause unknown."
            : "Only entries after the service date count. Earlier top-offs stay in the log."),
        n.list.length ? n.list : [s.oil],
        (e) => (e.type === "air" ? weeks[e.week].coldPsi[e.wheel] + " psi before air" : "Oil & filter"),
        "Amber is right rear. Pale lines are the other three tires. External sensors show change from each tire’s first check. + marks air added. Stripes mark missing data.",
      ],
      [
        "How did pump pressure change from July to December?",
        Math.abs(s.change) + " psi " + (s.change < 0 ? "lower." : "higher."),
        fmt(a.pumpPsi) +
          " psi on " +
          eventDate(a) +
          " to " +
          fmt(b.pumpPsi) +
          " on " +
          eventDate(b) +
          ". Same simulated test, separate gauge. No readings between checks or diagnosis.",
        s.pump.map((w) => ({ ...w, week: weeks.indexOf(w) })),
        (w) => w.pumpPsi + " psi",
        source.pump + " No continuous pressure feed.",
      ],
      [
        "Is the engine working harder on the same hill?",
        "Average up " + fmt(s.delta) + " points.",
        "First four climbs averaged " +
          fmt(s.avgStart) +
          "% engine load. Last four averaged " +
          fmt(s.avgEnd) +
          "% at the same speed. Cargo, gear and weather are unknown.",
        [s.before, s.after].map((r, i) => ({
          date: r.at(-1).date,
          week: weeks.indexOf(r.at(-1)),
          title: range(r),
          value: fmt(i ? s.avgEnd : s.avgStart) + "% avg",
        })),
        (r) => r.value,
        source.engine + " Aug 19 is missing.",
      ],
      [
        "How far since the last oil change?",
        fmt(s.age) + " miles.",
        "Last recorded at " +
          fmt(s.oil.mi) +
          " miles on " +
          eventDate(s.oil) +
          ". " +
          (s.age
            ? "The prior interval was " + fmt(s.oil.mi - s.oils.at(-2).mi) + " miles."
            : "That is the latest week on file.") +
          " No service interval is assumed.",
        s.oils,
        (e) => fmt(e.mi) + " mi",
        source.oil + " Drops mark service dates.",
      ],
    ][topic];
    $("response").innerHTML =
      '<div class="bubble">' +
      list[0] +
      '</div><div class="reply"><h3>' +
      list[1] +
      "</h3><p>" +
      list[2] +
      "</p></div>";
    $("jumps").innerHTML = list[3]
      .map(
        (e) =>
          '<button data-week="' +
          e.week +
          '" aria-pressed="' +
          (e.week === index) +
          '"><b>' +
          (e.title || eventDate(e)) +
          "</b><span>" +
          list[4](e) +
          "</span><i>↗</i></button>",
      )
      .join("");
    $("hint").textContent = list[5];
    document.querySelectorAll(".lane").forEach((el, i) => el.classList.toggle("current", i === t));
    $("show").childNodes[0].textContent = [
      "See the tire log ",
      "See the shop tests ",
      "Compare the climbs ",
      "See oil changes ",
    ][t];
  }
  function browse(type) {
    filter = type;
    const match = (w, i) =>
      type === "All" ||
      (type === "Oil"
        ? at(i).some((e) => e.type === "oil")
        : type === "Air"
          ? at(i).some((e) => e.type === "air")
          : type === "Pump"
            ? w.pumpPsi != null
            : !!w.climb);
    const selected = weeks.map((w, i) => ({ ...w, i })).filter((w) => match(w, w.i));
    $("filters").innerHTML = ["All", "Air", "Pump", "Climbs", "Oil"]
      .map(
        (t) => '<button data-filter="' + t + '" aria-pressed="' + (type === t) + '">' + t + "</button>",
      )
      .join("");
    $("rows").innerHTML =
      "<p>" +
      selected.length +
      " of " +
      weeks.length +
      " weeks · " +
      (type === "All"
        ? "Cold tires from four external sensors, shop gauge tests, engine computer samples and service entries."
        : source[{ Oil: "oil", Pump: "pump", Climbs: "engine", Air: "air" }[type]]) +
      "</p>" +
      selected
        .map(
          (w) =>
            '<button data-week="' +
            w.i +
            '" aria-pressed="' +
            (index === w.i) +
            '"><b>' +
            eventDate(w) +
            "</b><span>" +
            fmt(w.mi) +
            " mi</span><span>" +
            (type === "Pump"
              ? w.pumpPsi + " psi"
              : type === "Climbs"
                ? w.climb.loadPct + "% load · " + fmt(w.climb.rpm) + " rpm · " + w.climb.coolantF + " °F"
                : at(w.i).map(entryText).join(" · ") || "Weekly reading") +
            "</span><i>↗</i></button>",
        )
        .join("");
  }
  function project() {
    matching(topic);
    const p = VanBook.project(s, Number($("trip").value));
    $("distance").textContent = fmt(p.tripMiles) + " mi";
    $("trip").setAttribute("aria-valuetext", fmt(p.tripMiles) + " miles");
    const scale = Math.max(p.previous, p.atEnd) * 1.06;
    $("done").style.width = (s.age / scale) * 100 + "%";
    $("planned").style.width = (p.tripMiles / scale) * 100 + "%";
    $("prior").style.left = (p.previous / scale) * 100 + "%";
    $("doneLabel").textContent = fmt(s.age) + " mi so far";
    $("newLabel").textContent = "+" + fmt(p.tripMiles) + " mi planned";
    $("milestone").textContent =
      p.atEnd > p.previous
        ? "Yes, by " + fmt(p.atEnd - p.previous) + " miles."
        : p.atEnd === p.previous
          ? "You’d match it exactly."
          : "You’d finish " + fmt(p.previous - p.atEnd) + " miles short.";
    $("estimate").textContent =
      "At " +
      fmt(p.finish) +
      " miles on the odometer you’d have driven " +
      fmt(p.atEnd) +
      " miles since service. Last time you went " +
      fmt(p.previous) +
      " miles between changes.";
  }
  $("trip").oninput = project;
  function init() {
    events = records(extras);
    s = summary(weeks, events);
    draw();
    move(index);
    ask(topic);
    browse(filter);
    project();
    for (const k of Object.keys(options)) $(k).disabled = extras.includes(k);
    $("reset").disabled = !extras.length;
    $("storage").textContent =
      (extras.length
        ? extras.length + " trial " + (extras.length === 1 ? "entry. " : "entries. ")
        : "") +
      (persistent
        ? "Trial entries stay in this browser until cleared."
        : "Storage unavailable. Changes last for this page only.");
  }
  function focusAt(el) {
    el.scrollIntoView({ block: "start" });
    el.focus({ preventScroll: true });
  }
  $("seek").oninput = (e) => move(+e.target.value);
  $("prev").onclick = () => move(index - 1);
  $("next").onclick = () => move(index + 1);
  $("questions").onclick = (e) => {
    const el = e.target.closest("button");
    if (el) ask(+el.dataset.topic);
  };
  $("filters").onclick = (e) => {
    const el = e.target.closest("button");
    if (el) {
      browse(el.dataset.filter);
      document.querySelector("[data-filter][aria-pressed=true]").focus({ preventScroll: true });
    }
  };
  for (const section of ["jumps", "rows"])
    $(section).onclick = (e) => {
      const el = e.target.closest("[data-week]");
      if (!el) return;
      move(+el.dataset.week);
      focusAt($("recordtitle"));
    };
  $("show").onclick = () => {
    browse(["Air", "Pump", "Climbs", "Oil"][topic]);
    $("ledger").open = true;
    focusAt($("ledger").querySelector("summary"));
  };
  for (const k of ["air", "oil", "reset"])
    $(k).onclick = () => {
      extras = k === "reset" ? [] : [...extras, k];
      index = 24;
      topic = k === "oil" ? 3 : 0;
      filter = "All";
      try {
        if (extras.length) localStorage.setItem(key, JSON.stringify(extras));
        else localStorage.removeItem(key);
      } catch {
        persistent = false;
      }
      init();
      focusAt($("questions").querySelector("[aria-pressed=true]"));
    };
  $("save").onclick = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(exportBook(extras), null, 2)], { type: "application/json" }),
    );
    const a = document.createElement("a");
    a.download = "nebi-simulated-history.json";
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  init();
})();
