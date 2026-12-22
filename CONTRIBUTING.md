# Working on Nebi Garage

Start with the [workshop](BUILD-WITH-ME.md). A short description of something the demo got wrong is useful. Please only use synthetic data in code, examples, issue comments, screenshots and pull requests. Don't add secrets, VINs, service records, route history, photos of people, real conversations or raw captures. Keep experiments local. This project does not accept vehicle-control features or unattended external communications.

## Source map

- `src/starts.js` generates ten fictional starts and their reference. Time is in seconds. Missing samples are null.
- `src/page.html`, `src/page.css`, `src/screen.css` and `src/logic.js` render the mechanic view.
- `src/lab.html`, `src/lab.css` and `src/lab.js` run the connection experiment against the same data.
- `src/memory-data.js` builds the fictional history and joins service events to readings. `src/memory.html`, `src/memory.js` and `src/memory.css` display it. Trial entries use a browser-local list of fixed options.
- `src/matches.js` ranks simulated options and produces subject-specific draft material. `src/handoff.js` and `src/handoff.css` implement the local previews and downloads. Check the recipient reset, timing boundary and omitted travel details.
- `src/van.svg` is an original side elevation. The local fonts in `src/fonts/` include their license files.
- `build.cjs` inlines styles, scripts, artwork and fonts into the three HTML documents in `docs/`.

## Checks and release

Use Node.js 22 or 24. Run `node build.cjs` and `node --test tests/*.test.cjs`. No packages are required. Confirm the generated HTML changes with the source. Open all three pages on phone and desktop. Test the timing boundary at 8 seconds, missing values on Dec 15, keyboard replay, the comparison toggle and a draft that sends nothing. Inspect the public files for personal information and unexpected network requests.

The portrait asset is a separate snapshot. To refresh it, load `docs/index.html#post` at 864 × 1080 CSS pixels with device scale 2. Wait for fonts, check that nothing clips and save a 1728 × 2160 PNG as `docs/nebi-garage.png`. Keep the simulation label, clear marker timing, and unknown cause in the picture.

At `docs/memory/index.html`, check all four questions, dates against the plotted markers, missing readings at Aug 19, an added service, reload, reset, JSON export and the 380-mile comparison boundary. Run the optional browser checks with Python Playwright and its Chromium and WebKit browsers installed using `python tests/check_memory.py` from the repository root. Generate the second portrait the same way as the first with `docs/memory/index.html#post` and save it to `docs/memory/van-history.png`. Check the visible source labels.

For a change use a topic branch and a pull request with the exact test steps. GitHub Pages serves `main` from `/docs`. Check all three public URLs and both PNGs after publication against the expected files. Revert a faulty change with a normal, reviewed revert commit. Do not connect this static project to a working vehicle or private system.
