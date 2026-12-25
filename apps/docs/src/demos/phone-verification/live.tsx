import { PhoneVerification } from "@vera-ui/phone";

export default function Example() {
  return (
    <PhoneVerification
      defaultCountry="US"
      description="We only use it to sign you in."
      ways={["text", "call"]}
      onSend={() => new Promise((done) => setTimeout(done, 400))}
      onCheck={(_, code) => code === "482913"}
      className="w-80 max-w-full"
    />
  );
}
