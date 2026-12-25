import { ArrowRight, DownloadSimple, Plus } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button startIcon={<Icon icon={Plus} weight="bold" />}>New Student</Button>
      <Button variant="secondary" startIcon={<Icon icon={DownloadSimple} />}>
        Download Marks
      </Button>
      <Button variant="ghost" endIcon={<Icon icon={ArrowRight} />}>
        Next Class
      </Button>
    </div>
  );
}
