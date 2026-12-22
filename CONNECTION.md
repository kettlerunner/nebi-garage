# What can a 2021 Ram ProMaster 3500 actually report?

[Compare connections](https://kettlerunner.github.io/nebi-garage/connection/) · [Signal inventory](src/signals.js) · [Bench plan](PLAN.md)

This example is for the 3.6 L gasoline chassis. No real scan is included. The 61 rows in the guide include individual monitor checks and separate records. They are **not 61 live readings**. The standard column is a selection of Mode 01 parameters. The gateway column uses the 36 entries in the Advantech Gen 3 table. These are different ways to ask for data. Even matching ID numbers can mean different things.

## What the van already knows

The [2021 ProMaster instrument cluster and trip computer](https://vehicleinfo.mopar.com/assets/publications/en-us/Ram/2021/ProMaster/104362_21_VF_OM_EN_USC_DIGITAL_E2_V2.pdf#page=40) show engine coolant temperature, distance, fuel consumption, average speed and driving time. Ram also describes a duty-cycle oil change reminder and a low engine oil pressure warning. Use those as cross-checks where they apply. A dash warning alone cannot give us numeric pressure, a service record or proof that a diagnostic reader can access the underlying signal.

## What to ask the shop

> Could you save the list of supported generic engine parameters for this van, plus one live snapshot with the units? If your tool offers it, please include the engine controller’s Mode 01 support replies starting with 00, 20 and 40, keeping each controller separate. Could you also open Ram live data and check whether you see individual left front, right front, left rear and right rear pressures in PSI, engine oil pressure, transmission fluid temperature and oil life? Please identify the module and tool for each. Just a look at what it reports. No resets, programming or code clearing.

A screenshot or a named report is a useful checklist. Only normalized support replies work with the offline decoder below. Keep the report private. A shop tool may have access or software the Pi lacks.

## Pick the experiment first

| Question | First fields to seek | Gate before we build a chart |
| --- | --- | --- |
| What happened at startup? | RPM 0C, controller voltage 42, coolant 05 and run time 1F | Record the first valid sample time for each stream. If the link arrives late, show the gap. Keep gateway battery voltage distinct from ECU voltage. Neither measures the camper battery bank. |
| Is the engine working harder? | Speed 0D, calculated load 04, RPM 0C, throttle 11, manifold pressure 0B, intake temperature 0F, coolant 05, timing 0E and both banks of fuel trims 06 through 09 | Match road grade, speed, warm-up, payload and conditions. Log sample age. A difference by itself cannot explain a cause. |
| Is the transmission running hotter? | Enhanced Ram transmission temperature or gateway 25. Also test support for oil temperature 5C, fuel rate 5E, torque 61 through 63 and gear A4 on generic OBD. | Verify the exact controller, units, update interval and comparison with a shop tool. Generic parameter definitions alone give no vehicle guarantee. |
| Which tire keeps losing air? | Four pressure values with known positions and timestamps. Gateway 28 is a candidate. Gateway 27 alone is a warning. | Check cold readings against a gauge, confirm position and freshness, and repeat after a rotation. A stationary sensor may be reporting an older value. Keep missing wheels blank. |
| Is the steering pump losing pressure? | Separate test with a suitable gauge at a shop | Neither catalog here supplies steering hydraulic pressure. Engine oil pressure, fuel pressure and RPM cannot stand in for it. |
| When was the last oil change? | A dated owner entry or service record. Check for odometer A6 or gateway 03, and oil life on gateway 26. | Verify mileage against the dash. A remaining-life estimate does not establish when work was done. |
| Did a fault recur? | Mode 01 PID 01 includes a lamp, code count and monitor status. Read actual codes and freeze frames separately where available. | Keep stored, pending, permanent and freeze-frame records distinct. Monitor readiness does not count misfires. The support decoder does not read trouble codes. |

## How to choose the link

**Engine first.** Borrow a generic scanner before spending money. For a wired bench reference, an [OBDLink SX](https://www.scantool.net/obdlink-sx/) or [OBDLink EX](https://www.obdlink.com/products/obdlink-ex/) can serve as a generic USB candidate. The EX’s Ford-specific features do not establish enhanced Ram coverage. Test Pi serial recognition, reconnect, sleep current, sample cadence and coexistence with navigation. These adapters can transmit. Keep the private recorder limited to approved read queries. The public project has no vehicle transport.

**Enhanced diagnostics.** [OBDLink's coverage chart](https://www.obdlink.com/wp-content/uploads/2021/11/mxp-enhanced-diag-support-coverage2021-10-21.pdf) includes Ram live data on page 5, the ProMaster through 2021 on page 27 and FCA tire modules on pages 35 and 36. Those are separate lists. They do not establish four PSI values for this chassis. [OBDLink describes the app coverage check](https://support.obdlink.com/support/solutions/articles/43000705533). Buying Bluetooth hardware does not automatically give a Pi application the mobile app's proprietary definitions. [ProMasters Only](https://apps.apple.com/us/app/promasters-only/id6737483353) lists engine oil pressure, fuel trims and transmission temperature for the relevant generation. Treat that as a lead to verify on the actual van and proposed reader.

**Gateway.** The [BB-LD3IC-S data sheet](https://advdownload.advantech.com/productfile/PIS/BB-LD3IC-S/file/BB-LD3IC-S_DS%28052621%2920210526223602.pdf) describes a serial interface. Allow for a compatible USB to RS-232 interface to the Pi. The [Gen 3 manual](https://advdownload.advantech.com/productfile/Downloadfile3/1-1I7CBS8/BB-LD3IC-S_OBDII-Gateway-Gen3_Command%26Response_r2_5019cr.pdf) gives the catalog on page 10. It includes oil life and individual pressure fields, but no calculated engine load, manifold pressure or fuel trims. Page 6 limits the vehicle side to 20 parameter updates per second in aggregate. Battery voltage, fuel level and the engine lamp update at most once every two seconds. Polling the host faster cannot recover a brief voltage dip. Verify detection on this vehicle before using a support list. Page 7 describes data retained from the previous vehicle.

**Four-wheel proof.** [Ram’s 2021 ProMaster manual](https://vehicleinfo.mopar.com/assets/publications/en-us/Ram/2021/ProMaster/104362_21_VF_OM_EN_USC_DIGITAL_E2_V2.pdf#page=146) describes wheel sensors, radio transmission and the low-pressure warning. For a four-wheel chassis the gateway’s six-byte field uses slots 1, 2, 3 and 6 for front left, front right, rear left and rear right respectively. See pages 14 and 15 of the gateway manual. Only test this mapping if 28 is supported. Check the same values on the Pi before committing to that hardware for tire history. Retain factory alerts and regular physical checks.

## Inspect support offline

The page uses fixed synthetic examples. It has no device or upload interface. Run the same parser privately with Node 22 or 24. Supply only one controller's normalized, space-separated payloads with one reply per line. Strip headers, lengths, padding and prompts first. Never combine controllers. No VIN, vehicle logs or private files belong in this repository.

Example in PowerShell for the standard path, with invented bytes.

```powershell
@'
41 00 BF BE 80 03
41 20 00 03 A0 01
41 40 D4 80 00 00
'@ | node tools/inspect.cjs obd
```

Example for the Advantech path, with a simulated warning field only.

```powershell
'01 01 A0 09 00 01 02 04 07 08 09 0D 27 FE' | node tools/inspect.cjs gateway
```

- Generic support replies start with 41 00. Read 32 bits from most to least significant. The last bit announces another block. If that block is missing, later entries stay unknown. The tool expects consecutive blocks in order with one response per block. See the [J1979 table](https://www.csselectronics.com/pages/obd2-pid-table-on-board-diagnostics-j1979) and [python-OBD command descriptions](https://python-obd.readthedocs.io/en/latest/Command%20Tables/).
- For the gateway, pass a single complete A0 support reply after vehicle detection. The tool checks its framing, length, checksum and duplicate identifiers against the format on page 20. ID 04 here means fuel level. On generic OBD, PID 04 means calculated engine load.
- `listed` means the response advertises a candidate. `subfield` means more bits must be inspected inside a reported container. `absent` means the field was not advertised on this path. `unknown` means evidence is missing. Unmapped IDs are retained. A false experiment flag only means this input has yet to establish the required field set.
- Before accepting any live value, check its source, unit, scale, range, capture time, repeatability and behavior through a disconnect. A later private recorder should retain these details and distinguish stale, unavailable and fresh observations. No verified readings are added to a real vehicle history by this exercise.
