const fs = require("fs"),
  path = require("path"),
  read = (f) => fs.readFileSync(f, "utf8");
const base = "fonts/";
process.chdir(path.join(__dirname, "src"));
const topo = Array.from({ length: 47 }, (_, i) => {
  let a = i * 14 + 15,
    b = i * 9 + 18;
  return (
    '<path d="' +
    Array.from({ length: 141 }, (_, n) => {
      let theta = (2 * Math.PI * n) / 140;
      let f =
        1 +
        0.09 * Math.sin(theta * 4 + i * 0.035) +
        0.048 * Math.sin(8 * theta + i * 0.069) +
        0.019 * Math.cos(10 * theta + i * 0.23) +
        0.024 * Math.cos(6 * theta + i * 0.16) +
        0.009 * Math.sin(theta * 19 + i * 0.06);
      let x =
          648 +
          Math.cos(theta) * a * f +
          Math.sin(theta) * b * 0.24 +
          9 * Math.sin(theta * 2 + i * 0.25),
        y =
          148 +
          Math.sin(theta) * b * f -
          Math.cos(theta) * a * 0.23 +
          5 * Math.cos(4 * theta + i * 0.14);
      return (n ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }).join("") +
    'Z" stroke-width="' +
    (i % 5 ? 1 : 1.8) +
    '"/>'
  );
}).join("");
const files = {
  pagecss: read("page.css"),
  labcss: read("lab.css"),
  experiment: read("lab.js"),
  data: read("starts.js"),
  buildlink: "./build/index.html",
  van: read("van.svg"),
  logic: read("logic.js"),
  responsive: read("screen.css"),
  topo:
    '<svg class="contour" aria-hidden="true" viewBox="0 0 840 310" preserveAspectRatio="xMidYMid slice" stroke="#769e7b" fill="none">' +
    topo +
    "</svg>",
};
for (const [k, n] of Object.entries({
  bold: "barlow-700",
  medium: "barlow-500",
  mono: "ibm-plex-mono-500",
}))
  files[k] = fs.readFileSync(base + n + ".woff2").toString("base64");
for (const icon of ["flag", "wave", "msg", "lock", "info", "arrow", "play", "x"])
  files[icon] =
    '<svg aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85"><use href="#ic-' +
    icon +
    '"/></svg>';
let licenses = ["barlow", "ibm-plex-mono"].map((f) => read(base + f + "-license.txt")).join("\n");
let out = read("page.html")
  .replace(/\{\{(\w+)\}\}/g, (_, k) => files[k])
  .replace("catches<br>on", "catches <br>on")
  .replace("</body>", "<!--\n" + licenses.replaceAll("--", "- -") + "\n--></body>");
if (/\{\{\w+\}\}/.test(out)) throw Error("Missing placeholder");
fs.mkdirSync("../docs/build", { recursive: true });
fs.writeFileSync("../docs/index.html", out);
const lab = read("lab.html")
  .replace(/\{\{(\w+)\}\}/g, (_, k) => files[k])
  .replace("</body>", "<!--\n" + licenses.replaceAll("--", "- -") + "\n--></body>");
fs.writeFileSync("../docs/build/index.html", lab);
const memoryFiles = {
  ...files,
  memorycss: read("garage.css") + read("memory.css"),
  book: read("memory-data.js"),
  match: read("matches.js"),
  handoff: read("handoff.js"),
  servicecss: read("handoff.css"),
  memlogic: read("memory.js"),
};
const memory = read("memory.html")
  .replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in memoryFiles)) throw Error("Missing asset " + k);
    return memoryFiles[k];
  })
  .replace("</body>", "<!--\n" + licenses.replaceAll("--", "- -") + "\n--></body>");
fs.mkdirSync("../docs/memory", { recursive: true });
fs.writeFileSync("../docs/memory/index.html", memory);
const connectionFiles = {
  ...files,
  garagecss: read("garage.css"),
  connectioncss: read("connection.css"),
  signals: read("signals.js"),
  comparison: read("connection.js"),
};
const connection = read("connection.html")
  .replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in connectionFiles)) throw Error("Missing asset " + k);
    return connectionFiles[k];
  })
  .replace("</body>", "<!--\n" + licenses.replaceAll("--", "- -") + "\n--></body>");
fs.mkdirSync("../docs/connection", { recursive: true });
fs.writeFileSync("../docs/connection/index.html", connection);
fs.writeFileSync("../docs/.nojekyll", "");
