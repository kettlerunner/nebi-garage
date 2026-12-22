"use strict";
const $ = (id) => document.getElementById(id),
  $$ = (s) => document.querySelectorAll(s);
const post = location.hash === "#post" && innerWidth === 864;
if (post) document.body.classList.add("post");
const icon = (s) =>
  '<svg class="icon" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><use href="#ic-' +
  s +
  '"/></svg>';
const show = (n) => n.toLocaleString("en-US"),
  sec = (t) => "+" + t + " s";
let event = events[9],
  compare = true,
  choice = 0,
  cursor = 16,
  timer = null,
  continueFrom = false;
const flags = events.filter((e) => e.at),
  flagdays = flags
    .map((e) => e.day)
    .join(", ")
    .replace(/, (\d+)$/, " and $1");
const dates = $("dates"),
  seek = $("seek"),
  play = $("play"),
  voice = $("voice"),
  chart = $("chart");
dates.innerHTML = events
  .map(
    (e, j) =>
      '<button type="button" class="' +
      (e.at ? "flagged" : "") +
      '" data-ix="' +
      j +
      '" aria-label="December ' +
      e.day +
      ", " +
      (e.at ? "flag at " + e.at + " seconds" : "no driver flag") +
      (e.gap ? ", first 3 seconds missing" : "") +
      '" title="Dec ' +
      e.day +
      " · " +
      e.when +
      " AM" +
      (e.gap ? " · Late connection" : "") +
      '">' +
      (e.at ? icon("flag") : '<span class="bar"></span>') +
      '<span class="day">' +
      e.day +
      "</span></button>",
  )
  .join("");
document.querySelector(".axis").innerHTML = [0, 4, 8, 12, 16, 20, 24]
  .map((t) => '<span style="left:' + (t / 24) * 100 + '%">' + t + "s</span>")
  .join("");
function y(m, value) {
  return m ? 120 + 15 + ((14.65 - value) / 3) * 92 : 12 + ((1450 - value) / 950) * 94;
}
function x(i) {
  return i * 12.5;
}
function draw() {
  let h =
    "<defs>" +
    ["#d5f387", "#76d9ef"]
      .map(
        (c, m) =>
          '<linearGradient id="g' +
          m +
          '" x1="0" x2="0" y1="0" y2="1"><stop stop-color="' +
          c +
          '" stop-opacity=".23"/><stop offset="1" stop-color="' +
          c +
          '" stop-opacity=".01"/></linearGradient>',
      )
      .join("") +
    '<pattern id="missing" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="2" height="9" fill="#beccbe55"/></pattern></defs>';
  for (let i = 0; i <= 12; i++)
    h += '<path d="M' + i * 50 + ' 0v240" stroke="#92aa96" opacity="' + (i % 2 ? 0.09 : 0.23) + '"/>';
  for (let i = 0; i <= 8; i++)
    h += '<path d="M0 ' + i * 30 + 'h600" stroke="#92aa96" opacity="' + (i % 4 ? 0.115 : 0.29) + '"/>';
  if (event.gap) h += '<rect width="' + x(event.gap * 2) + '" height="240" fill="url(#missing)"/>';
  if (event.at)
    h +=
      '<rect x="' +
      (event.at * 25 - 18) +
      '" y="0" width="36" height="240" fill="#ffbb64" fill-opacity=".08"/><path d="M' +
      event.at * 25 +
      ' 0v240" stroke="#ffbb64" stroke-width="1.4" stroke-dasharray="4 4"/>';
  for (let m = 0; m < 2; m++) {
    const path = (arr) =>
      arr
        .map((s, i) => (s ? [x(i), y(m, s[m]).toFixed(2)].join(",") : ""))
        .filter(Boolean)
        .join(" L");
    const a = path(event.samples),
      g = x((event.gap || 0) * 2),
      base = 120 * (m + 1);
    h += '<path d="M' + a + " L600 " + base + " L" + g + " " + base + 'Z" fill="url(#g' + m + ')"/>';
    if (compare)
      h +=
        '<path d="M' +
        path(median) +
        '" fill="none" stroke="#dce8dc" opacity=".76" stroke-width="2" stroke-dasharray="5 6"/>';
    h +=
      '<path d="M' +
      a +
      '" stroke="' +
      (m ? "#76d9ef" : "#d5f387") +
      '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
  }
  $("graph").innerHTML = h;
  $("graph").setAttribute(
    "aria-label",
    "Engine speed and control module voltage for December " +
      event.day +
      (compare ? " with the dashed median of seven unflagged starts." : ".") +
      (event.gap ? " Data missing before 3 seconds." : ""),
  );
}
function setCursor(i) {
  cursor = i;
  seek.value = times[i];
  const a = event.samples[i],
    r = median[i],
    t = times[i];
  $("rpm").textContent = a ? show(a[0]) : "N/A";
  $("volts").textContent = a ? a[1].toFixed(1) : "N/A";
  $("rpmref").textContent = compare ? "vs " + show(r[0]) + " rpm" : "";
  $("vref").textContent = compare ? "vs " + r[1].toFixed(1) + " V" : "";
  $("stamp").textContent = "Dec " + event.day + " · " + event.when + " AM · " + sec(t);
  $("needle").style.left = (i / 48) * 100 + "%";
  $("needle").style.borderColor = t === event.at ? "#ffbb64" : "#f2f8da96";
  document.querySelectorAll(".knob").forEach((el, m) => {
    el.hidden = !a;
    if (a) el.style.top = (y(m, a[m]) / 240) * 100 + "%";
  });
  seek.setAttribute(
    "aria-valuetext",
    t +
      " seconds, " +
      (a ? a[0] + " rpm and " + a[1].toFixed(1) + " volts" : "no data") +
      (t === event.at ? ", driver flag" : ""),
  );
}
function placeVoice() {
  let trigger = ((event.at || 12) / 24) * chart.clientWidth;
  let left = Math.max(
    -chart.offsetLeft + 8,
    Math.min(trigger - voice.offsetWidth / 2, chart.clientWidth - voice.offsetWidth + 10),
  );
  voice.style.left = left + "px";
  voice.style.setProperty("--tip", trigger - left + "px");
}
function render() {
  stop();
  continueFrom = false;
  dates
    .querySelectorAll("button")
    .forEach((b, j) => b.setAttribute("aria-pressed", events[j] === event));
  voice.classList.toggle("blank", !event.at);
  voice.title = event.at
    ? "Jump to the driver’s voice marker. Symptom onset is unknown."
    : "No voice marker";
  voice.disabled = !event.at;
  voice.innerHTML = event.at
    ? icon("wave").replace('class="icon"', 'class="wave"') +
      '<span>“Max, it just did it again.”</span><span class="time">Spoken ' +
      sec(event.at) +
      "</span>"
    : "No driver flag on this start";
  $("fact").textContent = event.at
    ? "When the driver spoke, engine speed was " +
      medianRPM(event) +
      " rpm below the median." +
      (event.gap ? " The first 3 seconds are missing." : "")
    : "No driver flag on Dec " + event.day + ".";
  $("source").textContent =
    "Simulated start on Dec " +
    event.day +
    " at " +
    event.when +
    " AM. The voice marker records when the driver spoke. The symptom could have started earlier. " +
    (event.at ? "Driver marker at " + sec(event.at) + ". " : "No marker recorded. ") +
    (event.gap ? "The recorder connected 3 seconds late. " : "") +
    "Comparison dates in December: " +
    group.map((e) => e.day).join(", ") +
    ".";
  $("samples").innerHTML = times
    .map(
      (t, i) =>
        '<tr class="' +
        (t === event.at ? "chosen" : "") +
        '"><td>' +
        t +
        (t === event.at ? " ⚑" : "") +
        "</td><td>" +
        (event.samples[i]?.[0] ?? "N/A") +
        "</td><td>" +
        median[i][0] +
        "</td><td>" +
        (event.samples[i]?.[1]?.toFixed(2) ?? "N/A") +
        "</td><td>" +
        median[i][1].toFixed(2) +
        "</td></tr>",
    )
    .join("");
  draw();
  placeVoice();
  setCursor((event.at || 8) * 2);
  ask(choice);
}
function stop() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  play.innerHTML = icon("play");
  play.setAttribute("aria-label", continueFrom ? "Resume replay" : "Play from start");
  play.title = play.getAttribute("aria-label");
}
play.onclick = () => {
  if (timer !== null) {
    continueFrom = true;
    stop();
    return;
  }
  if (!continueFrom || cursor === 48) setCursor(0);
  play.innerHTML = icon("pause");
  play.setAttribute("aria-label", "Pause replay");
  play.title = "Pause replay";
  timer = setInterval(() => {
    setCursor(cursor + 1);
    if (cursor === 48) {
      continueFrom = false;
      stop();
    }
  }, 500);
};
seek.oninput = () => {
  continueFrom = true;
  stop();
  setCursor(Math.round(Number(seek.value) * 2));
};
voice.onclick = () => {
  continueFrom = false;
  stop();
  setCursor(event.at * 2);
};
$("compare").onclick = () => {
  compare = !compare;
  $("compare").setAttribute("aria-pressed", compare);
  draw();
  setCursor(cursor);
};
dates.onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  event = events[+b.dataset.ix];
  render();
  if (document.querySelector(".replay").getBoundingClientRect().top < 0)
    document.querySelector(".replay").scrollIntoView({ block: "start" });
};
const labels = ["Flag history", "At the flag", "Data gaps", "Next check"];
$("presets").innerHTML = labels.map((l, i) => '<button data-q="' + i + '">' + l + "</button>").join("");
$("presets").onclick = (e) => {
  if (e.target.matches("button")) ask(+e.target.dataset.q);
};
function ask(q) {
  choice = q;
  const s = event.at ? event.samples[event.at * 2] : null;
  const qa = [
    [
      "How often did the driver flag this?",
      flags.length + " of the last " + events.length + " cold starts.",
      "The driver left a marker on Dec " +
        flagdays +
        ". Each time, engine speed was below the median at the marker.",
    ],
    [
      "What changed at the flag?",
      s ? show(s[0]) + " rpm at " + sec(event.at) + "." : "No flag on Dec " + event.day + ".",
      s
        ? "The comparison was " +
          show(median[event.at * 2][0]) +
          " rpm. Module voltage was " +
          s[1].toFixed(1) +
          " V versus " +
          median[event.at * 2][1].toFixed(1) +
          " V. The readings alone can’t explain the symptom."
        : "Pick a start marked with a flag to inspect that moment.",
    ],
    [
      "What didn’t we capture?",
      "No steering pressure readings.",
      "The Dec 15 recorder connected 3 seconds late. The hatched area shows the gap. No start includes steering pressure or steering effort.",
    ],
    [
      "What would help narrow this down?",
      "A second observation.",
      "Ask whether the wheel was already turning at the marker. The owner could share another start from similar conditions. A technician would still need to assess the steering.",
    ],
  ][q];
  $("question").textContent = qa[0];
  $("answer").innerHTML = "<b>" + qa[1] + '</b><span class="context">' + qa[2] + "</span>";
  $$("#presets button").forEach((b, i) => b.setAttribute("aria-pressed", i === q));
}
$("request").onclick = () => {
  stop();
  $("bodymsg").value =
    "Could you share another cold start like the one on Dec " +
    event.day +
    "? If you noticed the steering catch, was the wheel already turning when it happened? No location or trip history needed.";
  $("draftmsg").textContent = "Nothing will be sent.";
  $("draft").showModal();
};
$("copybtn").onclick = async () => {
  const msg = $("bodymsg");
  if (!msg.value.trim()) {
    $("draftmsg").textContent = "Enter a request first.";
    return;
  }
  try {
    await navigator.clipboard.writeText(msg.value);
    $("draftmsg").textContent = "Copied. Nothing was sent.";
  } catch {
    msg.select();
    $("draftmsg").textContent = "Use Copy on the selected text. Nothing was sent.";
  }
};
if (post) {
  document.querySelector(".ask").appendChild(document.querySelector(".history"));
  $("answer").innerHTML = "";
}
render();
document.fonts.ready.then(placeVoice);
new ResizeObserver(placeVoice).observe(chart);
