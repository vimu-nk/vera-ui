import type { ReactElement } from "react";
import { StoryRouter } from "../navigation/router";
import { BerthPlanningPage } from "./berth-planning";
import { ControlRoomPage } from "./control-room";
import { CustomerCasePage } from "./customer-case";
import { DashboardPage } from "./dashboard";
import { DispatchPage } from "./dispatch";
import { Broken, Maintenance, NoAccess, NotFound } from "./errors";
import { FormPage } from "./form";
import { Frame, type PageArgs } from "./frame";
import { ListPage } from "./list";
import { ReceivePage } from "./receive";
import { RecordPage } from "./record";
import { SearchPage } from "./search";
import { SettingsPage } from "./settings";
import { SignInPage } from "./sign-in";
import { VoyagePage } from "./voyage";
import { WorkshopPage } from "./workshop";

const PAGES: Record<string, (args: PageArgs) => ReactElement> = {
  home: (args) => <DashboardPage {...args} />,
  invoices: (args) => <ListPage {...args} />,
  employees: (args) => <RecordPage {...args} />,
  orders: (args) => <FormPage {...args} />,
  settings: (args) => <SettingsPage {...args} />,
  search: (args) => <SearchPage {...args} />,
  voyages: (args) => <VoyagePage {...args} />,
  dispatch: () => <DispatchPage />,
  workshop: () => <WorkshopPage />,
  control: () => <ControlRoomPage />,
  case: () => <CustomerCasePage />,
  receive: () => <ReceivePage />,
  berths: () => <BerthPlanningPage />,
  payroll: () => <NoAccess title="Payroll" />,
  reports: () => <Broken title="Reports" />,
};

/** All the pages as one small app, so every link and menu item leads somewhere real. */
export function App({ start }: { start: string }): ReactElement {
  return (
    <StoryRouter start={start}>
      {(path, go) => {
        const [area = "home", ...rest] = path.split("/");
        if (area === "sign-in") return <SignInPage step={rest[0]} go={go} />;
        if (area === "maintenance") return <Maintenance />;
        const page = PAGES[area];
        return (
          <Frame path={path} go={go}>
            {page ? page({ go, rest }) : <NotFound go={go} />}
          </Frame>
        );
      }}
    </StoryRouter>
  );
}
