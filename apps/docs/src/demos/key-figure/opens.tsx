import { CalendarCheck } from "@phosphor-icons/react";
import { Icon, KeyFigure } from "@vera-ui/react";

export default function Example() {
  return (
    <KeyFigure
      label="Leave Requests"
      icon={<Icon icon={CalendarCheck} size="sm" />}
      value={23}
      note="9 are for next week"
      help="Requests that nobody has answered yet."
      href="/leave"
      className="w-72 max-w-full"
    />
  );
}
