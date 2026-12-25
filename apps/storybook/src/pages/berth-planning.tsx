import { CraneTower } from "@phosphor-icons/react";
import {
  EmptyState,
  Page,
  PageHeader,
  ToastProvider,
  UnplannedList,
  useToast,
} from "@vera-ui/react";
import {
  BerthPlan,
  type BerthVessel,
  berthProblems,
  type CraneJob,
  CranePlan,
  findBerths,
  type PlannedCrane,
  placeInBerth,
} from "@vera-ui/shipping";
import { type ReactElement, useState } from "react";
import { wait } from "../planning/data";
import {
  arriving,
  asWork,
  closures,
  craneJobs,
  meridianCranes,
  meridianJobs,
  planBays,
  planCranes,
  quay,
  tide,
  vessels,
  ZONE,
} from "../shipping/data-port";

const rules = { quay, closures, tide };
const cranesOf: Record<string, readonly PlannedCrane[]> = {
  horizon: planCranes,
  meridian: meridianCranes,
};
const clock = new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: ZONE });

/** Who comes on the left, the quay on the right, and the cranes of the chosen vessel under it. */
export const BerthPlanningPage = (): ReactElement => (
  <ToastProvider>
    <Terminal />
  </ToastProvider>
);

function Terminal(): ReactElement {
  const toast = useToast();
  const [all, setAll] = useState<readonly BerthVessel[]>([...vessels, ...arriving]);
  const [jobs, setJobs] = useState<Record<string, readonly CraneJob[]>>({
    horizon: craneJobs,
    meridian: meridianJobs,
  });
  const [chosen, setChosen] = useState("horizon");
  const waiting = all.filter((each) => each.position === undefined);
  const find = (id: string) => all.find((each) => each.id === id) as BerthVessel;
  const berth = (id: string, to: Pick<BerthVessel, "position" | "start" | "end">) =>
    setAll((old) => old.map((each) => (each.id === id ? { ...each, ...to } : each)));
  const vessel = find(chosen);
  const cranes = cranesOf[chosen];
  const title = `${vessel.name}, ${vessel.voyage}`;

  return (
    <Page
      header={
        <PageHeader
          title="Berth Planning"
          description="Give every vessel a place at the quay. Choose one to plan her cranes."
        />
      }
    >
      <div className="flex items-start gap-4 max-lg:flex-col">
        <UnplannedList
          headingLevel={2}
          className="lg:w-72 lg:shrink-0"
          label="Arriving Vessels"
          items={waiting.map(asWork)}
          resources={quay.berths}
          resourceLabel="Berth"
          timeZone={ZONE}
          suggest={(item) =>
            findBerths(find(item.id), all, rules).map(({ berth: { id }, start, end }) => ({
              resource: id,
              start,
              end,
            }))
          }
          judge={(item, place) => {
            const at = placeInBerth(rules, find(item.id), place, all);
            return {
              words: at
                ? berthProblems(
                    find(item.id),
                    { row: at.position, from: Number(at.start), to: Number(at.end) },
                    all,
                    rules,
                    (moment) => clock.format(moment),
                  )
                : [],
              blocked: false,
              pushed: [],
            };
          }}
          onPlan={(item, place) => {
            const at = placeInBerth(rules, find(item.id), place, all);
            if (!at) return;
            berth(item.id, at);
            toast.success(`${find(item.id).name} Has a Berth`, {
              description: "Her agent and the pilots have been told.",
            });
          }}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-6 max-lg:w-full">
          <BerthPlan
            label="South Terminal"
            {...rules}
            vessels={all}
            timeZone={ZONE}
            cranes={11}
            selected={chosen}
            onSelect={({ id }) => setChosen(id)}
            onChange={async ({ vessel: { id }, position, start, end }) => {
              await wait(400);
              berth(id, { position, start, end });
            }}
          />
          <section aria-labelledby="cranes" className="flex min-w-0 flex-col gap-3">
            <h2 id="cranes" className="m-0 type-heading-03 text-text-primary">
              Cranes for {title}
            </h2>
            {cranes ? (
              <CranePlan
                key={chosen}
                label={title}
                cranes={cranes}
                bays={chosen === "horizon" ? planBays : planBays.slice(0, 12)}
                jobs={jobs[chosen] ?? []}
                leaves={vessel.end}
                timeZone={ZONE}
                onChange={async ({ job, ...to }) => {
                  await wait(400);
                  setJobs((old) => ({
                    ...old,
                    [chosen]: (old[chosen] ?? []).map((each) =>
                      each.id === job.id ? { ...each, ...to } : each,
                    ),
                  }));
                }}
              />
            ) : (
              <EmptyState icon={CraneTower} size="sm" title="No Crane Plan Yet" headingLevel={3}>
                The terminal shares it a day before she arrives.
              </EmptyState>
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}
