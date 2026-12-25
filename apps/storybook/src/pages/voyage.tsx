import { ArrowsClockwise, Export, Printer } from "@phosphor-icons/react";
import {
  Breadcrumbs,
  ChartFrame,
  Container,
  DataTable,
  type DataTableColumn,
  ExportMenu,
  FilterBar,
  GridItem,
  ItemList,
  LayoutGrid,
  Lozenge,
  Page,
  PageHeader,
  PriorityIndicator,
  ProportionBar,
  TableFooter,
  TableToolbar,
  TabNavigation,
  useDataTable,
} from "@vera-ui/react";
import {
  BayPlan,
  LegUtilization,
  PortRotation,
  ReeferMonitor,
  VesselProfile,
} from "@vera-ui/shipping";
import { type ReactElement, useState } from "react";
import {
  bayContainers,
  bayShape,
  capacity,
  legs,
  NOW,
  ports,
  reefers,
  rotation,
  structures,
  vesselBays,
} from "../shipping/data";
import type { PageArgs } from "./frame";

interface Booking {
  id: string;
  customer: string;
  from: string;
  to: string;
  containers: number;
  weight: number;
  status: string;
}

const CUSTOMERS = [
  "Lansdowne Traders",
  "Hill Country Foods",
  "Albany Textiles",
  "Yonkers Seafood",
  "Atlantic City Spices",
  "Northfield Farms",
  "Dover Paper Mills",
];
const ROUTES = [
  ["Los Angeles", "Savannah"],
  ["Oakland", "New York"],
  ["Los Angeles", "New York"],
  ["Seattle", "Savannah"],
] as const;
const STATES = ["loaded", "loaded", "waiting", "loaded", "papers", "waiting", "loaded", "rolled"];
const bookings: Booking[] = Array.from({ length: 41 }, (_, i) => {
  const [from, to] = ROUTES[(i * 3) % ROUTES.length] as (typeof ROUTES)[number];
  const containers = 1 + ((i * 7) % 12);
  return {
    id: `VB-${61200 + i}`,
    customer: CUSTOMERS[(i * 5) % CUSTOMERS.length] as string,
    from,
    to,
    containers,
    weight: containers * (14 + ((i * 11) % 13)),
    status: STATES[(i * 3) % STATES.length] as string,
  };
});
const columns: DataTableColumn<Booking>[] = [
  { id: "id", header: "Booking" },
  { id: "customer", header: "Customer" },
  { id: "from", header: "From" },
  { id: "to", header: "To" },
  { id: "containers", header: "Containers", type: "number", summary: "sum" },
  {
    id: "weight",
    header: "Weight (t)",
    type: "number",
    summary: "sum",
  },
  {
    id: "status",
    header: "Status",
    type: "status",
    options: [
      { value: "loaded", label: "Loaded", tone: "success" },
      { value: "waiting", label: "In the Yard", tone: "neutral" },
      { value: "papers", label: "Papers Missing", tone: "warning" },
      { value: "rolled", label: "Moved to 613W", tone: "danger" },
    ],
  },
];

const CARGO = [
  { label: "Savannah", value: 2140 },
  { label: "New York", value: 1710 },
];
const EXCEPTIONS = [
  {
    id: "reefers",
    title: "Bananas are 4.7 °C too warm",
    note: "Bay 10, Row 02. The reefer team is on its way.",
    priority: "critical",
  },
  {
    id: "late",
    title: "Leaving Los Angeles 14 hours late",
    note: "212 containers miss their train in Savannah",
    priority: "high",
  },
  {
    id: "bookings",
    title: "5 bookings have papers missing",
    note: "Customs in Savannah needs them by January 5",
    priority: "medium",
  },
  {
    id: "stowage",
    title: "Crane QC 06 has stopped",
    note: "Bay 26 is 40 moves behind",
    priority: "medium",
  },
] as const;
const TABS = ["overview", "stowage", "bookings", "reefers"];

/** One voyage: where it is, what is wrong, and then the vessel, its bookings and its cold cargo. */
export function VoyagePage({ go, rest }: PageArgs): ReactElement {
  const tab = rest[0] && TABS.includes(rest[0]) ? rest[0] : "overview";
  const [bay, setBay] = useState(26);
  const table = useDataTable({ rows: bookings, columns, noun: ["booking", "bookings"] });
  return (
    <Page
      header={
        <PageHeader
          title="Vera Horizon, 612W"
          status={<Lozenge tone="danger">14 Hours Late</Lozenge>}
          breadcrumbs={
            <Breadcrumbs
              items={[
                { label: "Home", href: "home" },
                { label: "Voyages", href: "voyages" },
                { label: "Vera Horizon, 612W" },
              ]}
            />
          }
          facts={[
            { label: "Now", value: "Los Angeles, South Terminal" },
            { label: "Next Port", value: "Savannah, January 8" },
            { label: "On Board", value: "7,390 of 8,200 TEU" },
            { label: "Captain", value: "Mark Norwood" },
          ]}
          action={{ id: "times", label: "Update Times", icon: ArrowsClockwise }}
          actions={[
            { id: "print", label: "Print", icon: Printer, menuOnly: true },
            { id: "send", label: "Send Stowage Plan", icon: Export, menuOnly: true },
          ]}
          tabs={
            <TabNavigation
              aria-label="About This Voyage"
              current={tab}
              items={[
                { id: "overview", label: "Overview", href: "voyages/overview" },
                { id: "stowage", label: "Stowage", href: "voyages/stowage" },
                {
                  id: "bookings",
                  label: "Bookings",
                  count: bookings.length,
                  href: "voyages/bookings",
                },
                { id: "reefers", label: "Reefers", count: reefers.length, href: "voyages/reefers" },
              ]}
            />
          }
        />
      }
    >
      {tab === "overview" && (
        <>
          <ChartFrame title="Port Calls">
            <PortRotation label="Port Calls" calls={rotation} now={NOW} />
          </ChartFrame>
          <LayoutGrid>
            <GridItem span="half" className="flex flex-col gap-4 *:last:flex-1">
              <Container title="Needs Attention" count={EXCEPTIONS.length} padding="none">
                <ItemList
                  label="Needs Attention"
                  onItemPress={(id) => go(`voyages/${id === "late" ? "bookings" : id}`)}
                  items={EXCEPTIONS.map(({ id, title, note, priority }) => ({
                    id,
                    title,
                    description: note,
                    start: <PriorityIndicator priority={priority} showLabel={false} />,
                  }))}
                />
              </Container>
              <Container title="Where the Cargo Goes" description="Containers on board, by port">
                <ProportionBar label="Where the Cargo Goes" hideLabel parts={CARGO} />
                <p className="mt-3 mb-0 type-body-compact-01 text-text-secondary">
                  672 need a plug, and 38 carry dangerous goods.
                </p>
              </Container>
            </GridItem>
            <GridItem span="half">
              <ChartFrame title="How Full on Each Leg">
                <LegUtilization label="How Full on Each Leg" legs={legs} capacity={capacity} />
              </ChartFrame>
            </GridItem>
          </LayoutGrid>
        </>
      )}
      {tab === "stowage" && (
        <>
          <ChartFrame title="The Vessel" footer="Choose a bay to look inside">
            <VesselProfile
              label="The Vessel"
              bays={vesselBays}
              structures={structures}
              ports={ports}
              draft={{ forward: 12.8, aft: 13.4, limit: 14.5 }}
              selected={bay}
              onSelect={(each) => setBay(each.bay)}
            />
          </ChartFrame>
          <ChartFrame title={`Bay ${String(bay).padStart(2, "0")}`} footer="Seen from the stern">
            <BayPlan
              label={`Bay ${bay}`}
              bay={bay}
              {...bayShape(bay)}
              ports={ports}
              containers={bayContainers(bay)}
            />
          </ChartFrame>
        </>
      )}
      {tab === "bookings" && (
        <DataTable
          table={table}
          label="Bookings"
          toolbar={
            <TableToolbar
              searchPlaceholder="Search Bookings"
              quickFilter="status"
              filters={<FilterBar />}
            >
              <ExportMenu />
            </TableToolbar>
          }
          footer={<TableFooter />}
        />
      )}
      {tab === "reefers" && (
        <ChartFrame title="Reefers on Board" footer="Read 4 minutes ago">
          <ReeferMonitor label="Reefers on Board" containers={reefers} worstFirst />
        </ChartFrame>
      )}
    </Page>
  );
}
