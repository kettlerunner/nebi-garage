// Pipe only the normalized, single-controller support payloads described in CONNECTION.md.
const { inspect } = require("../src/signals.js");
const mode = process.argv[2];
if (!["obd", "gateway"].includes(mode) || process.stdin.isTTY) {
  console.error("Pipe support replies to node tools/inspect.cjs obd|gateway");
  process.exitCode = 2;
} else {
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    if (buf.length <= 2048) buf += chunk;
  });
  process.stdin.on("end", () => {
    try {
      const { path, nextBlock, advertised, unmapped, experiments, rows } = inspect(mode, buf);
      const fields = rows
        .filter((x) => x[path] !== null)
        .map((f) => ({ id: f[path], name: f.name, status: f.state }));
      console.log(
        JSON.stringify(
          {
            scope: "Support only. No readings verified.",
            path,
            nextBlock,
            advertised,
            unmapped,
            fields,
            fieldSetsListed: experiments,
          },
          null,
          2,
        ),
      );
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    }
  });
}
