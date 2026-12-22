// Fictional data, shared by the mechanic replay and the timing experiment.
// Days here are labels in an example month. All times are seconds from start.
// Each pair holds engine rpm and module voltage in volts. Null means no sample.
const events = [
  { day: 9, when: "6:50" },
  { day: 10, when: "7:20" },
  { day: 11, when: "7:16", at: 11, fall: 245 },
  { day: 12, when: "8:06" },
  { day: 13, when: "7:48" },
  { day: 14, when: "6:29" },
  { day: 15, when: "7:04", at: 6, fall: 260, gap: 3 },
  { day: 16, when: "8:13" },
  { day: 17, when: "7:02" },
  { day: 18, when: "7:42", at: 8, fall: 360 },
];
const times = Array.from({ length: 49 }, (_, i) => i / 2);
const refR = [
  850, 1190, 1330, 1240, 1190, 1150, 1130, 1110, 1100, 1090, 1080, 1070, 1060, 1050, 1040, 1030, 1020,
  1010, 1000, 995, 980, 970, 965, 955, 950, 942, 936, 930, 924, 917, 910, 905, 900, 895, 890, 885, 880,
  878, 874, 870, 865, 860, 854, 850, 845, 841, 838, 832, 826,
];
const refV = [
  12, 12.7, 13.3, 13.7, 13.9, 14, 14.1, 14.1, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2,
  14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2, 14.2,
  14.2, 14.2, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1, 14.1,
];
const group = events.filter((e) => !e.at);
events.forEach((e, j) => {
  let k = group.indexOf(e) - 3;
  e.samples = times.map((t, i) => {
    if (t < e.gap) return null;
    const wobble = Math.sin(i * 1.12 + j) * 9 + Math.cos(i * 0.51) * 12;
    const d = t - e.at;
    const dip = Math.exp((-d * d) / 1.09),
      recovery = Math.exp(-((d - 2.1) ** 2) / 1.9);
    const r = e.at
      ? refR[i] + (d === 0 ? -e.fall : wobble + 32 * Math.sin(i * 0.31) - dip * e.fall + recovery * 112)
      : refR[i] + k * 14 + Math.sign(k) * wobble * 0.32;
    const v = e.at
      ? refV[i] +
        (d === 0
          ? -0.6
          : 0.07 * Math.sin(i * 0.65) + 0.03 * Math.cos(i * 1.8) - 0.61 * dip + 0.12 * recovery)
      : refV[i] + k * 0.05 + Math.sign(k) * 0.022 * Math.cos(i * 0.7);
    return [Math.round(r), Math.round(v * 100) / 100];
  });
});
const median = times.map((t, i) =>
  [0, 1].map((m) => group.map((e) => e.samples[i][m]).sort((a, b) => a - b)[3]),
);
const medianRPM = (e) => median[e.at * 2][0] - e.samples[e.at * 2][0];

function connectionWindow(start, delay) {
  const readings = start.samples.map((s, i) => (times[i] < delay ? null : s));
  return {
    readings,
    atFlag: start.at == null ? null : readings[start.at * 2],
    count: readings.filter(Boolean).length,
  };
}
if (typeof module !== "undefined") module.exports = { events, times, median, group, connectionWindow };
