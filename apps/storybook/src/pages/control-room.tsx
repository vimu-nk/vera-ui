import { type LngLat, type MapHandle, MapView } from "@vera-ui/maps";
import {
  type Alert,
  AlertList,
  Freshness,
  KeyFigure,
  KeyValueList,
  Page,
  PageHeader,
  StatusIndicator,
} from "@vera-ui/react";
import { type ReactElement, useEffect, useRef, useState } from "react";
import { onDuty, siteAlerts } from "../places/data-alerts";
import { fleet, sites, towns, trips, type Vehicle, zones } from "../places/data-maps";
import { northeast } from "../places/data-northeast";
import { wait, ZONE } from "../planning/data";

/** Which marker an alert is about. */
const PLACE: Record<string, string> = {
  "Cold Store 2": "newark",
  "Building B": "newark",
  "UTT-6173": "t1",
  "HFR-4071": "t3",
  "Gate 3": "reading",
  "Tank 1": "richmond",
  "GFH-4070": "t5",
  "Compressor 1": "trinco",
};

/** Moves the vehicles a little along the way they point, as a live feed would. */
function useFleet(): { vehicles: readonly Vehicle[]; at: number } {
  const [state, setState] = useState(() => ({
    vehicles: fleet as readonly Vehicle[],
    at: Date.now(),
  }));
  useEffect(() => {
    const timer = setInterval(
      () =>
        setState(({ vehicles }) => ({
          at: Date.now(),
          vehicles: vehicles.map((each) => {
            if (each.speed === 0) return each;
            const turn = ((each.heading ?? 0) * Math.PI) / 180;
            const step = each.speed / 90_000;
            const at: LngLat = [
              each.at[0] + Math.sin(turn) * step,
              each.at[1] + Math.cos(turn) * step,
            ];
            return { ...each, at, seen: Date.now() };
          }),
        })),
      4000,
    );
    return () => clearInterval(timer);
  }, []);
  return state;
}

export function ControlRoomPage(): ReactElement {
  const { vehicles, at } = useFleet();
  const [alerts, setAlerts] = useState<readonly Alert[]>(siteAlerts);
  const [alert, setAlert] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const map = useRef<MapHandle>(null);
  const set = async (some: readonly Alert[], to: Partial<Alert>) => {
    await wait(250);
    const ids = some.map((each) => each.id);
    setAlerts((all) => all.map((each) => (ids.includes(each.id) ? { ...each, ...to } : each)));
  };
  const open = alerts.filter((each) => !each.takenBy && !each.snoozedUntil);
  return (
    <Page
      width="full"
      header={<PageHeader title="Control Room" description={<Freshness updatedAt={at} live />} />}
    >
      <div className="grid gap-4 2xl:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <KeyFigure
              label="On the Road"
              value={vehicles.filter((each) => each.speed > 0).length}
              note={`of ${vehicles.length} vehicles`}
              live
            />
            <KeyFigure
              label="On Time"
              value={0.86}
              type="percent"
              trend={{ change: -0.04, comparison: "on last week" }}
            />
            <KeyFigure
              label="Nobody on It Yet"
              value={open.length}
              note={`of ${alerts.length} alerts`}
              live
            />
            <KeyFigure label="People at Work" value={1017} note="in 13 places" />
          </div>
          <MapView
            ref={map}
            label="Sites and Vehicles"
            places={[...sites, ...vehicles]}
            routes={trips}
            areas={zones.slice(1)}
            names={towns}
            land={northeast}
            height="clamp(22rem, calc(100dvh - 21rem), 60rem)"
            selected={place}
            onSelect={(id) => {
              setPlace(id);
              setAlert(alerts.find((each) => PLACE[each.source ?? ""] === id)?.id ?? null);
            }}
            renderDetails={(each) => {
              const here = open.filter((some) => PLACE[some.source ?? ""] === each.id);
              return (
                <div className="flex flex-col gap-2">
                  {here.map((some) => (
                    <StatusIndicator
                      key={some.id}
                      status={some.severity === "critical" ? "danger" : "warning"}
                    >
                      {some.title}
                    </StatusIndicator>
                  ))}
                  <KeyValueList
                    layout="beside"
                    items={
                      "driver" in each
                        ? [
                            { label: "Driver", value: each.driver },
                            { label: "Speed", value: `${each.speed} km/h` },
                          ]
                        : [
                            { label: "Manager", value: each.manager },
                            { label: "People", value: each.people },
                          ]
                    }
                  />
                </div>
              );
            }}
          />
        </div>
        <AlertList
          label="Alerts"
          headingLevel={2}
          alerts={alerts}
          people={onDuty}
          timeZone={ZONE}
          selected={alert}
          onSelect={(each) => {
            setAlert(each.id);
            setPlace(PLACE[each.source ?? ""] ?? null);
          }}
          onTake={(some) =>
            set(some, { takenBy: { name: "You", mine: true }, snoozedUntil: undefined })
          }
          onRelease={(some) => set(some, { takenBy: undefined })}
          onSnooze={(some, until) => set(some, { snoozedUntil: until ?? undefined })}
          onPassOn={(some, person) => set(some, { takenBy: person, snoozedUntil: undefined })}
        />
      </div>
    </Page>
  );
}
