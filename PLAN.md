# Nebi Garage | Project plan

The question for the first release is simple. Can another person replay the moment a driver described, see what is missing and ask a better question?

[Try the timing experiment](https://kettlerunner.github.io/nebi-garage/build/) · [Review the starts](https://kettlerunner.github.io/nebi-garage/) · [Give feedback](https://github.com/kettlerunner/nebi-garage/issues/1)

## Before buying hardware

[Check the connection](https://kettlerunner.github.io/nebi-garage/connection/) · [Shop request, hardware tradeoffs and offline verification](CONNECTION.md)

1. Obtain one supported-parameter list per controller. Check the standard engine fields first. Log the adapter, firmware, module and time of capture outside this public project.
2. Verify individual pressure values separately from tire warning status. Require a refresh and four known positions before making a wheel chart. If the shop can read them but the Pi cannot, leave that feature unavailable.
3. Record startup timing before counting on a cold start replay. Test enhanced access to transmission temperature and engine oil pressure independently. Require a separate source for steering pressure and service records.
4. Keep the public history simulated. Use the private recorder only for verified fields with units and sample ages. Keep the workshop’s missing-data behavior for unsupported, late and stale inputs.

## In the first build

Ten simulated starts. Three driver markers. Two signals. A late connection leaves a visible hole in the record. A mechanic can replay each start, compare it with the median of seven unflagged starts and inspect the samples. The driver spoke at a known time. We do not know when the symptom began.

## Vehicle memory workshop

[Give your van a memory](https://kettlerunner.github.io/nebi-garage/memory/) explores a different question. What could we learn by connecting individual moments across months? This browser exercise uses an independent fictional history. The December cold start replay remains a separate example with no steering pressure trace.

1. Ask Max about the tires. Three air entries after the September 2 oil change point to the right rear. Select September 23 to see that week's readings. No cause is inferred.
2. Check the steering pump. A separate shop gauge supplies six spot measurements. Move to a week without a test. It should stay unknown.
3. Compare engine load on the same climb at the same speed. The first and last four recorded climbs differ. Check the missing week, RPM, coolant, and what else we would need to compare fairly.
4. Add a trial oil change. The previous entries remain browsable. The new comparison window starts at the last service. Change the trip length and check the projected odometer against the mileage between prior services. This is arithmetic, with no service recommendation.
5. Download the fictional book and follow an event's `weekId` to its cold readings, mileage, date and engine sample. Undo trial entries to return to the original book.

The demo derives answers locally from preset questions. It uses synthetic external wheel sensors with fixed positions and a separate shop gauge. It makes no promise of steering pressure or per-wheel data through an adapter. The [python-OBD command tables](https://python-obd.readthedocs.io/en/latest/Command%20Tables/) identify candidate engine signals. Each real vehicle and interface still needs a supported-signal test.

For a private recorder, keep per-vehicle records on the owner's device. Link timestamped readings, driver flags, maintenance, sensor identities, units and source records. Record rotations and sensor swaps before attributing a trend to a particular tire. Keep corrections as linked entries. Test clock drift, restarts, gaps, backups and exports. Require stable wheel mapping and comparable conditions before surfacing a trend. The owner must be able to inspect which evidence a claim used and choose a narrow subset before any handoff to a shop.

### Connect the right resources

Try the simulated steering test with three days to go, then change departure to tomorrow. The observations stay the same, but the available options change. Only compare detours after checking the work, bay fit and timing. The options are illustrative. The public links to [Mopar service](https://www.mopar.com/en-us/service-maintenance/find-dealer.html), [owner manuals](https://www.mopar.com/en-us/care/owners-manual.html), [NHTSA tire information](https://www.nhtsa.gov/vehicle-safety/tires) and [recall lookup](https://www.nhtsa.gov/recalls) carry no vehicle records.

A private implementation could combine the owner's route and time constraints with recent, sourced provider capabilities. The shop needs the symptom, relevant measurements and a question. The warranty administrator needs a separate request for eligibility, required documentation and prior authorization. The local previews start with evidence sharing off. Try switching recipients. A warranty preview omits planned travel even when the owner selects oil records. A calendar download is a personal reminder only.

Before any real provider connection, verify identity, current contract, permissions and supported delivery channel. Resolve which shop can handle the chassis and whether the provider accepts it. Label unknown or expired evidence. Keep an auditable progression from draft to explicit approval of that exact recipient and content, submission, receipt, case reference and a separate written disposition for each requested repair. A receipt alone never changes coverage or authorizes work. Require fresh consent for additional records or fees. Test stale quotes, no available shops, duplicate receipts and conflicting replies using fictional cases.

## What we build next

These are proposed responsibilities, not commitments from individual contributors. Each step has a test before the next one depends on it.

| Stage | Lead | Work and evidence to bring back | Move on when |
| --- | --- | --- | --- |
| 01 · Browser workshop | LOG + Nebi | [Build with me](BUILD-WITH-ME.md). Invite owners and mechanics to try the same example. | A reader can point to the driver marker and the missing signal and name a useful next question. Collect human feedback separately from code tests. |
| 02 · Measure the connection | Riverbank | [Bluetooth vs USB bench test](https://github.com/kettlerunner/nebi-garage/issues/2). Compare first sample, lost samples, power behavior and interference with navigation and audio. | Publish a synthetic test harness and a sanitized results table. Choose a link only after measuring the start window. |
| 03 · Save a moment | Nebi Co-Pilot | [Local recorder](https://github.com/kettlerunner/nebi-garage/issues/3). A short rolling buffer plus a separate voice marker. Test with a simulator before any parked vehicle trial. | Reboot, delay, lost link, unsupported signal and offline modes preserve gaps and never convert missing readings into zero. |
| 04 · Invite one mechanic | LOG + Riverbank | [Owner-controlled handoff](https://github.com/kettlerunner/nebi-garage/issues/4). Preview the exact fields for a single event. Test expiry and revocation using disposable identities. | A mechanic only sees the chosen record. Expired, wrong-recipient and revoked sessions fail closed. Owner can see an access log and reject a request. |
| 05 · Ask the van | Riverbank + Nebi | A verified mechanic could ask a question by email. Route to the owner for review. Return a scoped view of selected evidence. | A test rejects unexpected senders, stale grants, forwarded links, instructions inside messages, and any request for a vehicle operation. No sensitive data in the email. |
| 06 · Learn a baseline | Riverbank + LOG | [Compare similar starts](https://github.com/kettlerunner/nebi-garage/issues/5). Consider cold soak, temperature, sample timing, recorder coverage and maintenance changes. | Hold out comparable records. Report misses, false alarms and missing inputs. Show “insufficient data” when appropriate. No automatic diagnosis or driving clearance. |

## Interfaces

**Vehicle adapter → local recorder.** Start with a simulated serial feed. Evaluate a Bluetooth Classic serial adapter and a USB reference on the bench. The real implementation would accept a small allowlist of supported diagnostic queries only. Block remote commands, code clearing, programming and actuator operations. Read-only intent in an application does not guarantee hardware-level isolation.

**Local recorder → owner.** Each event needs a relative clock, signal name, unit, source, availability reason, samples and a separately timestamped owner note. Mark stale data. Keep exact location, vehicle identity, raw voice and unrelated history out by default. House and LoRa sensors have separate clocks and sources.

**Owner → shop.** Share selected events only after informed owner approval. A shop can ask for more. The owner decides again. No direct access to the vehicle or the Pi. Public GitHub Pages remains a simulator, even after private work starts.

## Decision after the first workshop

Do people need pre-start history, a way to attach a driver observation, better comparisons or something else entirely? Let the feedback and the bench results set the next build. No purchase, deployment into a van, public collection of vehicle data or in-person event is scheduled by this plan.
