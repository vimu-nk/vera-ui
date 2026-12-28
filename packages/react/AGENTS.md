<!-- Written by apps/docs/build/agents.ts from the pages of the website. Don't change it by hand. -->

# Building with Vera UI

Instructions for AI coding tools. They belong to the version of Vera UI that is installed here. Read
all of it before you build or change a screen.

## The Rules

1. **Design for this app.** Vera has parts and no page templates. Don't rebuild a page that you saw in
   an example, a story or another app. Begin with "Composing a Page" below.
2. **Look for a part first.** The list is at the end. Write your own only when nothing fits, and say so.
   Never rebuild a part by hand, such as a top bar, a menu, a table or an error page.
3. **Read a part's settings before you use it.** Each has a comment in the `.d.ts` files in `dist`.
   Never invent a setting: there is no `color="blue"`.
4. **Tokens only.** No hex colors, no `text-[13px]`, no colors of Tailwind's own palette.
   - Surfaces: `bg-background`, `bg-layer-01`, `bg-layer-02`. Lines: `border-border-subtle-01`.
   - Text: `text-text-primary`, `text-text-secondary`. Styles: `type-heading-03`, `type-body-01`.
   - Space: `gap-section-gap`, `gap-stack-md`, `gap-inline-sm`, `p-inset-lg`. They follow the density.
   - Corners: `rounded-control`, `rounded-container`, `rounded-overlay`.
5. **Never:** gradients, glows, blur, glass, a colored stripe on a card, a card in a card, pills
   everywhere, emoji as icons, ALL CAPS, `title=` tooltips.
6. **One filled button on a page.** Danger actions are red. A bin means delete.
7. **Words:** Title Case for titles, labels, buttons, tabs and statuses. Sentences use normal case.
   Buttons say what happens: "Approve Payroll", not "Submit". Messages don't blame.
8. **Every list, table and page has all its states:** loading, empty, wrong, no access, and full.
9. **Only real things.** No search, bell, menu item, number or chart that the app has no use for.
10. **Money, dates and numbers** go through `FormattedValue` and `FormatProvider`, never through your own formatting.
11. **It works with a keyboard, a screen reader and a thumb.** Icon buttons have a label.

## Setting Up

```css
@import "tailwindcss";
@import "@vera-ui/react/theme.css";
@import "@vera-ui/react/fonts.css";
```

Dark is `data-theme="dark"` on `<html>`, compact is `data-density="compact"`. Compose with `render`:
`<DialogTrigger render={<Button />}>Edit</DialogTrigger>`. Icons come from `@phosphor-icons/react`.

## Composing a Page

Vera has parts and no ready-made pages. A page that was made for somebody else's work never quite fits yours, and an app of copied pages looks like every other app. So begin with the work.

### 1. Four Questions First

Answer them in one sentence each, before you choose a part:

1. **Who opens this page, how often, and on what?** All day at a desk is another page than twice a year on a phone.
2. **What do they want to know first?** That goes to the top, and it's the largest thing on the page.
3. **What do they do here most?** That is the one main button.
4. **What is it like on a bad day?** Empty, two thousand rows, late, no connection.

### 2. The Shape Follows the Work

| The Work | The Shape | Parts |
| --- | --- | --- |
| Go through many of the same | A list, and the open one beside it | Split View, Data Table |
| Decide one after the other | One at a time, with the reasons | Work Queue |
| Look something up | The facts at the top, then one tab for each question | Page Header, Tab Navigation |
| Compare | One wide table or one chart | Comparison Table, Charts |
| Fill something in | One column, in named groups | Form Layout, Wizard |
| Plan over time | The plan, and what has no time yet beside it | Resource Schedule, Unplanned List |
| Watch what happens | A map or a board from edge to edge | Map View, Alert List |
| See how things are | What needs somebody, then a few numbers | Dashboards |

Most pages have one shape. If yours needs three, it is probably three pages.

### 3. One Frame for All Pages

The menu and the bar on top are the same everywhere, so they stand once, around all pages: an App Shell with a Side Navigation, and an App Header if you need one. Don't draw your own bar.

Inside it, each page is a Page with a Page Header. They bring the margins, so you never set them by hand. Choose the `width` by what is on the page: `reading` for text, `form` for forms and settings, `full` for tables, `edge` for a map.

### 4. Give Weight, Not Boxes

- **One thing leads.** It gets the most room. Four equal cards say that nothing matters more than the rest.
- **Space groups first,** then a thin line, then a Container. Never a card in a card.
- **One filled button on a page.** The others are quiet, or in the menu behind the three dots.
- **Use the names for space:** `gap-section-gap` between sections, `gap-stack-md` inside them.
- **Color says something:** a state, a link, the main button. It never decorates.

### 5. Finish It

Draw it loading, empty, full, wrong and locked. Look at it in dark, in compact and at 375 px. Then use it once with the keyboard alone.

### Signs That It Was Copied

- Four key figures on top, although nobody asked for them.
- A chart that leads to no decision.
- A search, a bell or a menu item that does nothing in this app.
- Every page has the same arrangement, whatever the work is.
- It would fit any other product if you changed the logo.

## All Parts

Each heading is the entry to import from. Everything under `@vera-ui/react/` also comes from
`@vera-ui/react`. The other packages are add-ons: install one only when the app needs it.

### `@vera-ui/react`

- `Icon`: Phosphor icons in one weight and five sizes, always with words nearby.

### `@vera-ui/react/actions`

- `Button`: Starts an action, such as saving, sending or approving.
- `IconButton`, `CloseButton`: A square button with only an icon, for tight places such as tables and toolbars.
- `ButtonGroup`: Lines up buttons that belong together, or joins them into one control.
- `MenuButton`, `SplitButton`, `OverflowMenu`: Opens a short list of related actions. Comes in three forms, for three different jobs.
- `Link`: Takes people to another page, another part of this one, or another website.
- `ToggleButton`: A button that stays pressed, for something that is on or off right away.
- `SegmentedControl`: One choice out of two to five, side by side, that changes a view at once.
- `Toolbar`, `ToolbarGroup`, `ToolbarButton`, `ToolbarSeparator`: A row of tools for the thing on screen. What doesn't fit moves into a menu by itself.
- `CopyButton`: Copies an ID, a link or a code, and says that it worked.
- `Kbd`: Shows the keys to press, written the way each person's own computer writes them.
- `FloatingActionButton`: The one main action on a phone screen, always within reach of a thumb.

### `@vera-ui/react/charts`

- `KeyFigure`, `KeyFigureRow`: One number that matters, with how it moved.
- `RollingNumber`: A number whose digits roll when it changes.
- `Trend`, `changeBetween`: How much something moved, and whether that is good.
- `Sparkline`: A chart as small as a word, for the shape of things.
- `Meter`: How full something is.
- `TargetBar`: Where a number is, and where it should be.
- `Gauge`: A dial for a reading that people know from a machine.
- `ProportionBar`: One whole, split into its parts, in a single line.
- `StatusHistory`: One block for each day or run, and whether it went well.
- `Countdown`: How much time is left, and whether that is enough.
- `ChartFrame`: The box around a chart: what it is, what it means, and the tools to look closer.
- `LineChart`: How something moved over time.
- `AreaChart`: How a total and its parts grew or shrank over time.
- `BarChart`: Amounts next to each other, to compare.
- `CombinedChart`: Bars for what happened, a line for what it should have been.
- `BarList`: Names in order of size, with a quiet bar behind each.
- `DonutChart`: The parts of one whole, with the total in the middle.
- `Treemap`: Many parts of one whole, as tiles that you can go into.
- `WaterfallChart`: How one number became another, step by step.
- `DivergingBar`: Above or below a middle: over budget, or what people agree with.
- `DotPlot`: Two values for each name, and the gap between them.
- `RangeBar`: From the lowest to the highest, with where it is now.
- `Histogram`: How many fall into each range.
- `BoxPlot`: The usual range of several groups, side by side, and the ones far outside.
- `ScatterChart`: Two measures of the same things, to see if they go together.
- `Heatmap`: Two lists that cross, with a color for how much.
- `CalendarHeatmap`: A color for every day, laid out like a calendar.
- `ParetoChart`: The few reasons that cause most of the trouble.
- `ControlChart`: Tells a real change from the usual ups and downs.
- `FunnelChart`: How many are left after each stage.
- `FlowDiagram`: How much goes from where to where.
- `RadarChart`: Several scores of one thing, as a shape.
- `RankingChange`: Who moved up and who moved down.
- `SmallMultiples`: The same little chart for each one, side by side.
- `LinkedCharts`, `useChartLinks`: Charts that point at the same day together.
- `Scorecard`, `scoreOf`: All targets of a team or a company on one page.
- `MeasureTree`: What a number is made of, all the way down.
- `AgingBar`, `ageSteps`: How old the open things are, from new to far too old.
- `CapacityRow`: How much is planned against how much there is, day by day.
- `PeriodPicker`: Which days the numbers are about, and what they are compared with.
- `ChartKey`: Which color is what, and a switch for each.
- `ChartTooltip`: The numbers at the place somebody points at.
- `ChartTable`: The numbers of a chart, as a table.

### `@vera-ui/react/core`

- `Divider`: A thin line between two things, with a word in it when the choice needs one.
- `ScrollArea`: A box that scrolls by itself, with slim bars and soft edges where there is more.

### `@vera-ui/react/data-display`

- `FormattedValue`, `EmptyValue`, `formatValue`: Numbers, money, shares and measures, written the same way everywhere.
- `RelativeTime`: How long ago something happened, with the exact time one step away.
- `LiveValue`: A value that shows when it changes: numbers roll, words light up for a moment.
- `SensitiveValue`: A salary or an account number, covered until somebody asks for it.
- `TruncatedText`: Cuts long text to fit, with the whole text one step away.
- `KeyValueList`: The facts about one thing: a label and its value, again and again.
- `Person`: A name with a face and a role, the same wherever people appear.
- `Avatar`: A small picture or the initials of a person, a team or a company.
- `Portrait`: A drawn person, for people who have no photo or don't want one.
- `AvatarGroup`: Several people in a small space, with all the names behind it.
- `Container`: The box that holds one part of a page, with a title and its actions.
- `Card`, `CardGrid`: One thing out of many, to look at, open or choose.
- `ItemList`: Rows with a title and a little more, to open or to choose.
- `ReorderList`: Rows that people put in the order they want.
- `Accordion`, `AccordionItem`: Sections that open and close, so that a long page starts short.
- `ShowMore`, `ShowMoreList`: The first lines or rows, and a button for the rest.
- `Tree`: Things inside of things: departments, folders, places in a warehouse.
- `Timeline`: What happened and what comes next, in order.
- `ActivityFeed`: Who did what to a record, the newest first.
- `ChangeList`: What was there before, and what is there now.
- `ApprovalTrail`: Who has said yes, who is next and how long it has been waiting.
- `Comment`, `CommentThread`, `CommentComposer`: A conversation right beside the thing it is about.
- `FileList`: The files of a record, to open, download or remove.
- `ImageGallery`: Small pictures in a row that open large.
- `ImageViewer`: A picture over the whole screen, to zoom in and to compare.
- `Prose`: Gives long text its rhythm: news, policies, help pages.
- `CodeSnippet`, `Code`: Code, keys and commands, ready to copy.

### `@vera-ui/react/data-table`

- `Table`, `TableHead`, `TableBody`, `TableFoot`, `TableRow`, `TableHeaderCell`, `TableCell`: A plain table for a few fixed facts.
- `DataTable`, `useDataTable`: Many rows that people sort, filter, choose and open.
- `type DataTableColumn`: What a column can hold, and what Vera does with it.
- `TableToolbar`: Search, quick filters and tools above a table.
- `FilterBar`: Narrows a table down with questions that read like a sentence.
- `SavedViews`, `useSavedViews`: Brings back filters, sorting and columns with one press.
- `TableSettings`, `ColumnMenu`: Which columns, in which order, and how tall the rows are.
- `GroupBy`: Puts rows under headings, with a count and a subtotal for each.
- `ColorRules`, `HighlightKey`: Colors rows and cells when something is true.
- `BulkActionBar`: What people can do with all the rows they chose.
- `RowActions`: What people can do with one row.
- `useCellEditing`, `EditHistory`: Lets people change a value right where they see it.
- `DataGrid`: For typing in a lot of values, the way a spreadsheet works.
- `ExportMenu`: Takes the rows out of the app, as a file or a copy.
- `TableFooter`: How many rows there are, and the way to the next page.
- `ComparisonTable`: Two to five things side by side, fact by fact.
- `SelectPanel`: A button that opens a list to check, with a search on top.
- `SearchHighlight`: Marks the words that people searched for.

### `@vera-ui/react/feedback`

- `SectionMessage`: A message in the page, beside the thing it is about.
- `Banner`, `OfflineBanner`: One line across the top, about the whole app.
- `useToast`, `ToastProvider`, `createToaster`: A short note in the corner that something worked, with an Undo when it helps.
- `InlineMessage`: A few quiet words beside the thing they are about, such as Saved.
- `EmptyState`: What people see when there is nothing to show, and what they can do about it.
- `Result`: The last page of a flow: how it ended and what comes next.
- `ErrorPage`: For the moments when there is no page: a wrong address, no access, a mistake of yours, or maintenance.
- `ErrorBoundary`: Keeps one broken part from taking the whole page with it.
- `ProgressBar`: How far something is, as a bar or a ring.
- `Spinner`: A small turning ring for a short wait.
- `Skeleton`, `SkeletonText`, `SkeletonCircle`, `SkeletonGroup`: Gray shapes in the place of what is coming.
- `LoadingBar`: A thin line on top while a page refreshes, with the old content still there.
- `TaskTray`: Long jobs in the corner, while people get on with their work.
- `Lozenge`: One to three words with a color, for the state that something is in.
- `StatusIndicator`: An icon and a word for a state that can change any moment.
- `Tag`: A category that people can filter by, open or take away.
- `Badge`: A small number that says how many are waiting.
- `PriorityIndicator`: Four small bars that show how urgent something is.
- `Freshness`, `SyncStatus`: How old the data on the page is, and whether it still arrives.
- `RecordPresence`, `EditConflict`: Who else has this record open, and what to do when two people changed it.
- `AILabel`: Says that a machine wrote or worked something out, and how to check it.

### `@vera-ui/react/forms`

- `Field`: The label, the help and the error around any input.
- `Form`, `ErrorSummary`: Holds the fields together, checks them, and lists what is left to fix.
- `TextInput`: One line of text: a name, an address, a reference number.
- `TextArea`: Several lines of text that grow with what people write.
- `NumberInput`: A number that people type or step up and down, with its unit.
- `SearchInput`: Finds something in what is on the page, or in the whole app.
- `PasswordInput`: A password that people can look at, with help to choose a good one.
- `OneTimeCode`: The short code from a message or an app, one box for each digit.
- `Select`: One choice, or several, from a list that people know.
- `Combobox`: A list that people search by typing, for long lists of people, places or products.
- `TagInput`: Many short texts in one field, such as email addresses or keywords.
- `Checkbox`, `CheckboxGroup`: Yes or no for one thing, or any number of choices from a short list.
- `RadioGroup`: One choice out of a few, all in sight.
- `Switch`: Turns one thing on or off, at once.
- `ChoiceTiles`: Large choices with room for an icon, a line of text and a price.
- `Slider`: Picks a value or a range by dragging, when the feeling counts more than the digit.
- `DatePicker`: A day that people type or pick from a calendar.
- `DateRangePicker`: A first and a last day, with quick choices such as Last 30 Days.
- `TimeInput`: A time of day that people type or pick from a list.
- `DateTimePicker`: A day and a time that make one moment, in a time zone that people can see.
- `RepeatPicker`: How often something comes back: every week, on the first Monday, five times.
- `Calendar`: A month that is always open, for pages where the day is the main thing.
- `FileUpload`: Adds files by dropping or choosing them, and shows how each one is doing.
- `PhotoEditor`: Lets people add their photo, or the logo of a company, and fit it into the frame.
- `PortraitEditor`: People make their own portrait from hair, skin, glasses, headwear, clothes and colors.
- `RepeatingRows`: Lines in a form that people add, copy, move and take out: an invoice, a list of passengers.
- `Fieldset`: Puts a name on a few fields that belong together.

### `@vera-ui/react/layout`

- `AppShell`: The frame of a whole app: header, navigation, page and panels, each in its place.
- `Page`: The content of one screen, with the right width, even spacing and a place for its header and its buttons.
- `PageHeader`: Says where people are and holds the actions of the page. It settles into one slim line when they scroll.
- `LayoutGrid`, `GridItem`: Puts parts beside each other and lets them wrap when the room gets small.
- `SplitView`: A list with the chosen record beside it. Close the record and the list is still where it was.
- `SidePanels`, `SidePanelsProvider`, `useSidePanels`: Help, comments or details beside the page. The page moves over, so both can be used at once.
- `ResizablePanels`: Two areas with a line between them that people can drag.
- `FormLayout`, `FormSection`, `FormRow`: Sections and rows for a long form, with the explanation beside the fields it is about.
- `ActionBar`: The buttons at the end of a form. They stay in view however long the form is.
- `SaveBar`: Comes up when something on the page has changed, and offers to save it or to undo it.
- `Wizard`: A long task in small steps, with everything read back before the end.
- `FullScreenTask`: One big job over the whole window, with nothing around it that could distract.
- `InlineEdit`: Click a value and change it right there. Enter saves it.
- `StackedHeaders`, `StackedSection`: Headers that stay in view while people scroll, so a long page always says where they are.
- `DashboardBoard`: A dashboard that people arrange themselves: add a card, make it bigger, move it.
- `SetupChecklist`: The first things to do in a new app, one at a time, with a button that starts each.
- `ImportSteps`: Brings a spreadsheet into your app: upload it, match the columns, fix what is wrong, done.
- `PrintSheet`, `PrintTable`, `PageBreak`: A document exactly as it comes out of the printer, on screen first: an invoice, a pay stub, a report.

### `@vera-ui/react/navigation`

- `SideNavigation`, `SideNavigationProvider`, `useSideNavigation`: The way around a whole app, down the left side.
- `SecondaryNavigation`: A second list beside the first, for an area with many pages, such as Settings.
- `AppHeader`, `AppHeaderAction`: The bar on top: logo, search, alerts and your account.
- `AccountMenu`: Who is signed in, with the theme, the density and the way out.
- `WorkspaceSwitcher`: Goes from one company, branch or site to another.
- `NavigationMenu`: Links across the top that open panels with more links.
- `Breadcrumbs`: Where this page sits, and the way back up.
- `Tabs`: Several views of one thing, one at a time, in the same place.
- `TabNavigation`: Tabs that are links, for the pages of one record.
- `Steps`: Where people are in something that goes in order.
- `Pagination`: Goes through a long list page by page.
- `RecordPager`, `StepTransition`: Previous and next, for reading one record after another.
- `PinnedAndRecent`, `usePinnedAndRecent`, `PinButton`: The records that people come back to, kept where they can find them.
- `WorkspaceTabs`: Several records open at once, like the tabs of a browser.
- `NotificationPanel`, `NotificationBell`: What happened while people were away, and what waits for them.
- `OnThisPage`: The sections of a long page, with a marker that moves along.
- `BottomNavigation`: The few places people go to most, near the thumb.
- `BackToTop`: A button that appears far down a long page.
- `SkipLink`: The first thing the Tab key reaches: straight to the content.

### `@vera-ui/react/overlays`

- `Dialog`, `DialogTrigger`, `DialogContent`, `DialogClose`: A window over the page for one task, such as editing an employee.
- `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerClose`: A panel from the side, to look at one record without leaving the list.
- `BottomSheet`, `BottomSheetContent`: A panel that people pull up from the bottom of a phone.
- `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `confirm`, `ConfirmHost`: The question before something that can't be taken back.
- `ConfirmPopover`: A small question right at the button.
- `useUnsavedChanges`, `UnsavedChangesDialog`: Asks before people walk away from something they haven't saved.
- `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverClose`: A small panel at a button, for settings and details that need a click.
- `Menu`, `MenuTrigger`, `MenuContent`, `MenuItem`, `MenuSeparator`: A list of actions that opens from a button.
- `ContextMenu`, `ContextMenuTrigger`, `ContextMenuContent`: The menu that opens with a right-click or a long press.
- `Menubar`, `MenubarTrigger`: File, Edit, View: a row of menus for a tool people work in all day.
- `Tooltip`, `TooltipProvider`: A few words that name an icon, on hover and on focus.
- `InfoTip`: A small (i) that explains a word when people ask.
- `PreviewCard`: A look at what is behind a link, before people click it.
- `CommandPalette`: Every page and action of the app, a few letters away.
- `KeyboardShortcuts`: The list of every shortcut in the app, one key away.
- `FeatureTour`, `Beacon`: Shows what is new, one step at a time, on the real page.
- `SessionTimeoutWarning`: Warns people before they are signed out, and lets them stay.

### `@vera-ui/react/planning`

- `KanbanBoard`: Cards in columns, from waiting to done. Drag one when it moves on.
- `EventCalendar`: A month, a week, a day or a list of what is coming. Drag an event to move it.
- `ResourceSchedule`, `PlaceForm`: A row for each person, vehicle or room, with what they do along the day.
- `UnplannedList`, `findTimes`: What still needs a time, beside the schedule. Drag it over, or let it find a free place.
- `DraftPlanBar`, `useDraftPlan`: Lets people try changes to a plan where nobody sees them, and then publish all of them at once.
- `ShiftSchedule`: Who works when this week, with their hours, their leave and the shifts that nobody has yet.
- `WorkingHours`: When a place is open on each weekday, with breaks and the days that are different.
- `GanttChart`: A project along a calendar: what comes when, what waits for what, and what decides the end.
- `WorkQueue`: One thing at a time. Decide, and the next one comes up.
- `AlertList`: What is wrong right now, the worst first, and who looks after it.
- `FloorPlan`: A drawing of the office, the parking lot or the workshop, where people book a free place.
- `OrgChart`: Who reports to whom. Opens level by level, and finds anybody.
- `ProcessDiagram`: The steps something goes through, and where this one is now.
- `ViewSwitcher`, `DataViews`, `useView`: The same rows as a table, a board, a calendar or a schedule.

### `@vera-ui/barcodes`

- `QrCode`, `qrText`: Opens a link, joins a network or saves a contact on a phone.
- `Barcode`, `checkCode`: Every common kind of code, drawn sharp and checked before you print it.
- `CodeLabel`: A sticker with a title, a code and the few facts that people need.
- `LabelSheet`, `stickerPapers`: Prints labels at their real size, on stickers or on a label printer.
- `CodeScanner`: Reads codes with the camera, and shows your app's answer right on the picture.
- `ScanField`, `useHandheldScanner`: A text field that you can also fill with the camera or a handheld scanner.
- `ScanList`, `useScanList`: Checks a delivery against its order: what is here, what is missing, what doesn't belong.

### `@vera-ui/editor`

- `RichTextEditor`: Writes longer texts with headings, lists, links, tables and pictures.
- `MessageBox`: Writes a message or a comment, with files, mentions and a draft that isn't lost.
- `MentionChip`, `mentionsIn`: Names a person or a record in a text: type @ or #, and choose.
- `TemplateEditor`, `fillTemplate`: A letter that is written once, with blanks that your app fills in for each person.

### `@vera-ui/editor/view`

- `RichTextView`: Shows a text that somebody wrote, without loading the editor.

### `@vera-ui/maps`

- `MapView`: Places, vehicles, routes and areas on one map. It needs no map service.
- `MapWithList`: A map and a list of the same places. Point at one, and the other shows it.
- `JourneyPlayback`: Plays a trip again, with its stops, its speed and where it lost time.
- `LocationPicker`: Lets people choose a spot: search an address, press the map, or drag the pin.
- `MapSettings`: One setting for every map in your app: Vera's plain world, or streets from a map service.

### `@vera-ui/phone`

- `PhoneInput`: Takes a number however people write it, and gives you one clean form to store.
- `PhoneNumber`, `formatPhone`: Shows a number the way people read it. Press it to call.
- `PhoneVerification`: Makes sure that a number is theirs, with a code by text message or a call.
- `CountryPicker`, `CountryMark`, `allCountries`: Finds a country by its name, its two letters or its dialing code.

### `@vera-ui/rive`

- `RivePlayer`, `configureRive`: Plays a Rive file in your colors, with a pause button and a still picture.

### `@vera-ui/rive/scenes`

- `AnimatedScene`: Six small scenes for empty pages, finished tasks and first steps.

### `@vera-ui/shipping`

- `VesselSchedule`: Every sailing of a service, port by port, with who is late and why.
- `PortRotation`: The ports of one voyage in a line, with where she is now.
- `CutOffTimes`: The last moments for papers and containers, the nearest one on top.
- `ScheduleRecovery`: She is late. Compares the ways to catch up, with what each one costs.
- `SpeedFuelCurve`, `fuelCurve`: What one knot more or less costs, in fuel, money and hours.
- `BerthPlan`, `findBerths`: Who lies where on the quay, and when. Drag a vessel to move her.
- `CranePlan`: Which crane works on which bay, hour by hour.
- `CraneProductivity`: How fast each crane works, and if the vessel will leave on time.
- `VesselProfile`: The vessel from the side, with how full every bay is.
- `BayPlan`: One slice through the vessel, with every container in its slot.
- `ReeferMonitor`: Every cooled container, the ones that need somebody first.
- `LegUtilization`: How full the vessel is between ports, and what runs out first.
- `YardMap`, `YardBlock`: The yard from above, with how full each block is.
- `ContainerJourney`: Where your containers are on their round trip, and where they wait too long.
- `EquipmentBalance`: Which depot has too many empty containers, and which one too few.
- `FreeTimeClock`: How many free days are left, and what it costs after them.
- `CarbonRating`, `carbonLetter`: The rating of a vessel from A to E, and where the year will end.

### `@vera-ui/shipping/map`

- `VesselMap`: The fleet on the sea, with the way each vessel came and the way ahead.

### `@vera-ui/signature`

- `SignOff`: The words, a clear yes, the name and the mark, in one step.
- `SignatureField`: A signature as one field in a form. It opens a large sheet to sign on.
- `SignaturePad`, `SignatureImage`, `signaturePng`, `signatureSvg`: The paper to sign on, with a finger, a pen, a mouse or the keyboard.
- `SignedRecord`: Who signed, when, and the exact words they agreed to.
