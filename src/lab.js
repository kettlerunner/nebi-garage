const el = (id) => document.getElementById(id);
function update() {
  const d = Number(el("delay").value),
    f = Number(el("flag").value);
  const demo = { ...events[9], at: f };
  const { readings, atFlag, count } = connectionWindow(demo, d);
  el("ds").value = "+" + d + " s";
  el("fs").value = "+" + f + " s";
  el("timeline").style.setProperty("--t", (f / 24) * 100 + "%");
  el("timeline").style.setProperty("--gap", (d / 24) * 100 + "%");
  el("trace").setAttribute(
    "d",
    readings
      .map((s, i) => (s ? (i === d * 2 ? "M" : "L") + 12.5 * i + " " + (120 - (s[0] - 500) * 0.12) : ""))
      .join(" "),
  );
  el("spoken").textContent = "Spoke +" + f + " s";
  el("result").textContent = atFlag
    ? atFlag[0].toLocaleString("en-US") + " rpm when the driver spoke."
    : "We missed the reading at the voice marker.";
  el("desc").textContent =
    (atFlag
      ? f - d === 0
        ? "The first sample landed right at the marker."
        : f - d + " seconds of engine history before the marker."
      : "The recorder connected " + (d - f) + " seconds after the driver spoke.") +
    " Saved " +
    count +
    " of " +
    times.length +
    " samples.";
}
function setTimes(d, f) {
  el("delay").value = d;
  el("flag").value = f;
  update();
}
el("delay").oninput = el("flag").oninput = update;
el("late").onclick = () => setTimes(10, 8);
el("early").onclick = () => setTimes(0, 8);
el("reset").onclick = () => setTimes(3, 8);
update();
