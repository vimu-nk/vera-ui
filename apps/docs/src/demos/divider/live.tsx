import { Button, Divider } from "@vera-ui/react";

export default function Example() {
  return (
    <div className="flex w-72 flex-col gap-4">
      <Button fullWidth>Sign In with Email</Button>
      <Divider>or</Divider>
      <Button variant="secondary" fullWidth>
        Use a Security Key
      </Button>
    </div>
  );
}
