# Nebi Garage

**Build this with me.** What would you ask your van if it could remember the last ten times you started it?

[Compare the connections](https://kettlerunner.github.io/nebi-garage/connection/) · [Try the first experiment](https://kettlerunner.github.io/nebi-garage/build/) · [Open the mechanic view](https://kettlerunner.github.io/nebi-garage/) · [Join the conversation](https://github.com/kettlerunner/nebi-garage/issues/1) · [Project plan](PLAN.md)

I have a Raspberry Pi running a navigation system in my Roadtrek. The van is Nebi. The voice I talk to is Max. When I tell Max, “It just did it again,” I'd like my mechanic to have a little more to work with than my memory of a noise three states ago.

## [What can a ProMaster actually tell us?](https://kettlerunner.github.io/nebi-garage/connection/)

Four tire sensors. Can the Pi get four pressures? Compare standard OBD with an Advantech gateway, then flip a single field in the simulated replies. See which readings could support startup replay, a climb comparison or tire history. No vehicle has been scanned for this guide. The [shop checklist and offline decoder](CONNECTION.md) explain how to find out privately before buying hardware.

## Replay a cold start

The first build runs in a browser. No van, account, AI subscription or hardware required. Change when the recorder connects. See what a mechanic could actually review. Then try to break it.

<a href="https://kettlerunner.github.io/nebi-garage/"><img src="docs/nebi-garage.png" width="465" alt="Simulated cold-start comparison. The driver spoke at eight seconds, when engine speed was 660 rpm against a median of 1,020. No steering pressure reading or diagnosis."></a>

## [Give your van a memory](https://kettlerunner.github.io/nebi-garage/memory/)

Which tire did I put air in three times since the last oil change? Was the engine working harder on the same hill? See how Max answers from 24 weeks of invented records. Select a date to see all four tires, a separate shop gauge test when available, engine readings and the service history. Try a new service entry and change the length of the next trip. The answers and the mileage comparison change together.

<a href="https://kettlerunner.github.io/nebi-garage/memory/"><img src="docs/memory/van-history.png" width="465" alt="Simulated history. Right rear air added three times after the September oil change, with separate test points for pump pressure, engine load and service history."></a>

Choose a service and a departure window. See which fictional shop has room for the van, the right capabilities and enough time. Open a relevant public guide or preview a shop email, warranty inquiry or calendar reminder. A checkbox adds a specific set of invented readings to the draft. Changing the recipient starts a fresh preview. No real availability, coverage check, booking or submission occurs.

The two trial buttons save only a pair of choices in this browser when storage is available. Undo removes them. Download sample exports the invented history, including those choices. The [build plan](PLAN.md#vehicle-memory-workshop) explains how to check the result.

## Where to start

- **Owners and mechanics** can [take the five-minute workshop](BUILD-WITH-ME.md) or tell us which clue would make a mechanic's visit more productive.
- **Builders** can edit one synthetic example, run the checks and open a pull request. The [source map and release steps](CONTRIBUTING.md) explain how.
- **Riverbank** is the proposed communications and diagnostics workstream. **The Lumber Outlet Group (LOG)** is the field and community side. **Nebi Co-Pilot** is where private recordings and the owner’s decisions would live.

The workshop readings are invented. The connection guide uses documented field definitions with invented support examples. Ask Nebi shows four preset questions with local answers. The draft stays in the browser until you explicitly copy it. There is no connection to a vehicle, email, microphone, private account, real driver history or diagnostic service. The graphs cannot diagnose a fault. Actual vehicle support, access control and prediction remain future work.

## Run locally

Open `docs/connection/index.html`, `docs/index.html`, `docs/build/index.html` or `docs/memory/index.html` directly in a modern browser. For an edit, use Node.js 22 or 24. No npm install is needed.

```sh
node build.cjs
node --test tests/*.test.cjs
```

## Public project, private vehicles

Only discuss fictional examples here. Never post actual logs, recordings, VINs, plates, locations or personal details. See [contribution boundaries](CONTRIBUTING.md). The fonts carry their own [Barlow](src/fonts/barlow-license.txt) and [IBM Plex Mono](src/fonts/ibm-plex-mono-license.txt) licenses. No general software license has been selected yet.
