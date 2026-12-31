---
"@vera-ui/shipping": minor
"@vera-ui/react": patch
---

- New: `ContainerTracking` shows one container step by step, with what is planned, expected and really happened.
- New: `SpaceBySailing` shows what is still free on the next sailings, for each share that is sold on its own.
- `LegUtilization` has one bar for each leg, for what runs out first, with its name beside it and the others in words. It is always in rows, so `direction` is gone. The word `legUtilization.canRunOut` is gone too.
- `ReeferMonitor`: the containers that need a look come first, with the reason and how long it has lasted. All others are small. New settings: `now`, and `since` for each container. A container that drifts or has no signal now counts as one that needs a look. The word `reeferMonitor.noAlarms` is gone.
- `ScheduleRecovery` begins with what decides: back on time, cost, fuel and bookings, with the word Best. The chart shows the chosen way in color and the others in gray, and all dates open on demand.
- `BayPlan` lists the stacks that are too heavy beside the plan. Pressing one shows it in the plan. Containers have no stripes anymore, and the utility `container-ribs` is gone.
- Ports and kinds of containers are never yellow, because yellow only warns.
- `VesselProfile`, `YardMap`, `YardBlock` and `ContainerJourney` have softer colors on large areas.
- `PortRotation` on a clock says what its bars and dotted lines are. The words `planBar`, `realBar` and `wayLine` replace `portRotation.barsNote`.
- Repair: the meters beside the quay in `BerthPlan` have all their digits, and a line without room in a vessel is left out instead of cut in the middle of a time.
- Repair: the mark for dangerous goods in `BayPlan` by weight is red, as in the key.
- Repair: times in the list of `CranePlan` and `ResourceSchedule` on a phone stay on one line.
