import { KeyValueList, Sparkline } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyValueList
      className="w-80"
      items={[
        {
          label: "Line",
          value: (
            <Sparkline label="Orders" values={[31, 34, 33, 39, 42, 40, 47, 45, 51]} width={160} />
          ),
        },
        {
          label: "Area",
          value: (
            <Sparkline
              label="Orders"
              values={[31, 34, 33, 39, 42, 40, 47, 45, 51]}
              width={160}
              shape="area"
            />
          ),
        },
        {
          label: "Bars, Last One Not Over",
          value: (
            <Sparkline
              label="Orders"
              values={[31, 34, 33, 39, 42, 40, 47, 45, 28]}
              width={160}
              shape="bars"
              unfinished
            />
          ),
        },
        {
          label: "Win or Loss",
          value: (
            <Sparkline
              label="Months in Profit"
              values={[1, 1, -1, 1, 1, 1, -1, -1, 1, 1]}
              width={160}
              height={24}
              shape="win-loss"
            />
          ),
        },
        {
          label: "With a Target",
          value: (
            <Sparkline
              label="Attendance"
              values={[91, 92, 90, 93, 95, 94, 96]}
              target={93}
              width={160}
              tone="success"
            />
          ),
        },
        {
          label: "With a Gap",
          value: (
            <Sparkline label="Readings" values={[12, 14, 13, null, null, 17, 16, 19]} width={160} />
          ),
        },
      ]}
    />
  );
}
