# Nebi Garage

**Build this with me.** What would you ask your van if it could remember the last ten times you started it?

[Try the first experiment](https://kettlerunner.github.io/nebi-garage/build/) · [Open the mechanic view](https://kettlerunner.github.io/nebi-garage/) · [Join the conversation](https://github.com/kettlerunner/nebi-garage/issues/1) · [Project plan](PLAN.md)

I have a Raspberry Pi running a navigation system in my Roadtrek. The van is Nebi. The voice I talk to is Max. When I tell Max, “It just did it again,” I'd like my mechanic to have a little more to work with than my memory of a noise three states ago.

The first build runs in a browser. No van, account, AI subscription or hardware required. Change when the recorder connects. See what a mechanic could actually review. Then try to break it.

<a href="https://kettlerunner.github.io/nebi-garage/"><img src="docs/nebi-garage.png" width="465" alt="Simulated cold-start comparison. The driver spoke at eight seconds, when engine speed was 660 rpm against a median of 1,020. No steering pressure reading or diagnosis."></a>

## Where to start

- **Owners and mechanics** can [take the five-minute workshop](BUILD-WITH-ME.md) or tell us which clue would make a mechanic's visit more productive.
- **Builders** can edit one synthetic example, run the checks and open a pull request. The [source map and release steps](CONTRIBUTING.md) explain how.
- **Riverbank** is the proposed communications and diagnostics workstream. **The Lumber Outlet Group (LOG)** is the field and community side. **Nebi Co-Pilot** is where private recordings and the owner’s decisions would live.

Everything here uses invented data. Ask Nebi shows four preset questions with local answers. The draft stays in the browser until you explicitly copy it. There is no connection to a vehicle, email, microphone, private account, real driver history or diagnostic service. The graphs cannot diagnose a fault. Actual vehicle support, access control and prediction remain future work.

## Run locally

Open `docs/index.html` or `docs/build/index.html` directly in a modern browser. For an edit, use Node.js 22 or 24. No npm install is needed.

```sh
node build.cjs
node --test tests/*.test.cjs
```

## Public project, private vehicles

Only discuss fictional examples here. Never post actual logs, recordings, VINs, plates, locations or personal details. See [contribution boundaries](CONTRIBUTING.md). The fonts carry their own [Barlow](src/fonts/barlow-license.txt) and [IBM Plex Mono](src/fonts/ibm-plex-mono-license.txt) licenses. No general software license has been selected yet.
