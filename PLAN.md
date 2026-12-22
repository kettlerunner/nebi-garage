# Nebi Garage | Project plan

The question for the first release is simple. Can another person replay the moment a driver described, see what is missing and ask a better question?

[Try the timing experiment](https://kettlerunner.github.io/nebi-garage/build/) · [Review the starts](https://kettlerunner.github.io/nebi-garage/) · [Give feedback](https://github.com/kettlerunner/nebi-garage/issues/1)

## In the first build

Ten simulated starts. Three driver markers. Two signals. A late connection leaves a visible hole in the record. A mechanic can replay each start, compare it with the median of seven unflagged starts and inspect the samples. The driver spoke at a known time. We do not know when the symptom began.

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
