import { PhoneNumber } from "@vera-ui/phone";

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-2">
      <PhoneNumber value="+13125550123;ext=204" label="Office" home="US" icon />
      <PhoneNumber value="+442079460134" label="Buyer in London" home="US" icon />
      <PhoneNumber value="Ask at reception" label="After 6 PM" icon />
    </div>
  );
}
