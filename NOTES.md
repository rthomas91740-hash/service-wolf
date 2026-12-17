# Service Wolf — notes

## 2026-12-16 build 2026-12-16a (Claude)
Randy's asks (12-16, for the 12-17 service customer demo):
- Show arrival at a stop, in the zone or just outside it, time on site, idle inside the zone, departure.
- Part 2: phone check-in, to show the idea to customers who don't want to integrate service software.
- Name: "Service Wolf". Repo: `service-wolf` (Randy is creating it). Test live data in **restoration_hq**.
- Answers: Sample + Live toggle · adjustable buffer slider · all four screens · check-in in Geotab Drive · tech enters the job / WO # · live stops = any stop over X min.

Checked against restoration_hq on 12-16: `Trip.stopPoint` exists, and idling events end right at `nextTripStart`, so idle-during-stop overlap works.

## Open
- [x] Repo `service-wolf` created by Randy; pushed 12-16.
- [x] GitHub Pages on; live page checked 12-16 (build 2026-12-16a, logo + config served).
- [ ] Install in restoration_hq and check Live data on a real day. Its zones are vendor/office types, not customer sites, so many stops may show as "Unplanned".
- [ ] Confirm the Drive item appears and saves a check-in on Randy's phone.
- [ ] Demo uses **Sample data**. Never show another customer's live data in a demo.
