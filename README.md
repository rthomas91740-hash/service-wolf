# Service Wolf

A MyGeotab add-in by Fleet Wolf that proves every service call from the truck's own GPS, plus a Geotab Drive screen for techs to check in and out of jobs.

**Live page:** https://rthomas91740-hash.github.io/Service-Wolf/index.html (opens on sample data outside MyGeotab)

## What it shows (MyGeotab: Service Wolf)
- **Today's board:** calls, % arrived in zone, average time on site, idle at job sites (with an estimated fuel cost), phone check-in rate. A day-at-a-glance timeline per tech, a "Needs a look" list, and every stop in a table.
- **Visit timeline & map:** satellite or street map of the job-site zone, the buffer, where the truck parked (and how far outside the zone), the drive in/out and where the tech checked in. Timeline of arrive → idle → on site → depart.
- **Tech scorecard:** in-zone %, near/off-site, idle, check-in rate and gap, first arrival and last departure.
- **Proof of service:** a clean, printable visit log for one job site to send to the end customer.
- Controls: Sample/Live toggle, day + 1/7/30-day range, tech filter, **zone buffer slider** (what counts as "near"), minimum stop length, hide yard/home stops, CSV export, print/PDF.

## How live data works
- A stop = the parked time between two trips (`Trip.stop` → `Trip.nextTripStart`) at `Trip.stopPoint`, kept if longer than "Stops over".
- Job site = nearest zone within ½ mile. Graded **In zone** (inside), **Near** (within the buffer), **Off-site** (outside the buffer), **Unplanned** (no zone within ½ mile).
- Zones typed Office or Home are hidden as yard stops (checkbox). Stops over 12 hours are treated as parked overnight.
- Idle = the database's **Idling** rule events (`RuleIdlingId`) that overlap the stop.
- Phone check-ins are saved as AddInData (`addInId ayx96TFBWRo26zyDAJ40mVg`, `details.type = "swCheck"`) and matched to the stop by vehicle and time.

## Geotab Drive: Job Check-in
The tech types a job / work order # and taps **Check in** or **Check out**. It records the time, the phone's GPS (or the truck's GPS if the phone won't share it), and the nearest job site.

## Install (Randy)
1. MyGeotab → Administration → System → System Settings → Add-Ins → **New Add-In**.
2. Paste the contents of `addin-config.json`, Save, then refresh the page.
3. **Service Wolf** shows under Add-Ins in the menu. **Job Check-in** shows in Geotab Drive after the driver signs out and back in.
4. After any update is pushed, hard refresh (Ctrl+F5). GitHub Pages caches for about 10 minutes.

## Local preview
`node demo/preview-server.js` and then:
- http://127.0.0.1:8807/?demo=1: sample dashboard
- http://127.0.0.1:8807/?mock=1&demo=1: fake MyGeotab (click **Live data**)
- http://127.0.0.1:8807/?view=driver&mock=1&demo=1: Drive check-in screen

Map imagery: Esri World Imagery (satellite) and OpenStreetMap (street), loaded as plain tiles with no keys.
