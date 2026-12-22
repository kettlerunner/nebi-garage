# Build 01 | Give the van a memory

This is a self-paced build you can also run together on a shared screen. It takes about five minutes to try, or 20 minutes to change the code. Use only the invented starts included here.

## Before buying a reader

[Compare three simulated replies](https://kettlerunner.github.io/nebi-garage/connection/). Choose Tires in the systems menu and switch between the two gateway examples. Which field makes it worth testing a tire chart? Then switch to standard OBD and try Engine. Which path lists calculated load? Check your answers in the [field guide](CONNECTION.md).

## Try it without tools

1. [Open the experiment](https://kettlerunner.github.io/nebi-garage/build/). The driver speaks eight seconds after startup. The recorder takes three seconds to connect. How much history is there before the driver speaks?
2. Choose **Try a late connection**. The voice marker survives independently. A blank interval should stay blank, even when a prediction might look plausible.
3. Choose **Start recording at zero**. Move the driver marker to 12 seconds. The dip stays where it happened. The marker moves because the driver may speak later.
4. [Open the mechanic view](https://kettlerunner.github.io/nebi-garage/). Inspect Dec 18, then Dec 15. Drag across the first three seconds of the second recording. Compare a day without a flag. Toggle the dashed reference and open the sample table.
5. Ask a mechanic what they would want to see next. [Leave one question here](https://github.com/kettlerunner/nebi-garage/issues/1). Public comments only. Use invented examples.

## Change something yourself

Clone this repository or use GitHub's Download ZIP. In the project directory, run `node build.cjs` followed by `node --test tests/*.test.cjs`. Open `docs/build/index.html`.

In `src/lab.js`, find the line with `el("late").onclick`. Change `setTimes(10, 8)` to `setTimes(8, 8)`. Rebuild, refresh and try the late button. Does one reading at the moment of speech tell you anything about the seconds before it? Try `setTimes(8.5, 8)` next. Restore the original example when you finish.

The fixture and timing rule live in [src/starts.js](src/starts.js). The earliest available sample can be at or after the connection time. No interpolation fills a missing interval. The tests include the exact boundary.

## Want to use an AI assistant?

Copy this prompt into your coding tool of choice.

> Help me run the public Nebi Garage example from https://github.com/kettlerunner/nebi-garage. Start with the synthetic data and show me where each reading comes from. Add an experiment in which a recorder drops out halfway through a start and reconnects. Preserve the driver marker separately. Draw a gap instead of joining the two readings. Write a test that proves a missing reading cannot be mistaken for zero. Keep this entirely local with no Bluetooth, vehicle commands, private data or external services. Walk me through how to test it.

## If you host a group session

Open the example, hide the explanation and ask everyone to point out what changed. Have one person move the voice marker, one change the connection delay and a third describe what they can honestly tell the driver. End with one thing to improve. A suggestion is welcome even if you never write code.
