import { ArrowRight } from "@phosphor-icons/react";
import { Button, Icon } from "@vera-ui/react";

export default function Example() {
  return (
    <Button href="/components/link" variant="secondary" endIcon={<Icon icon={ArrowRight} />}>
      Read About Links
    </Button>
  );
}
