import { QrCode, qrText } from "@vera-ui/barcodes";

export default function Example() {
  return (
    <div className="flex flex-wrap justify-center gap-6">
      <QrCode
        value={qrText.wifi({ network: "Vera Guests", password: "new-york-2026" })}
        label="Guest Network"
        caption="Joins the guest network"
      />
      <QrCode
        value={qrText.contact({
          name: "Nicole Parker",
          company: "Vera Works",
          email: "nicole@example.com",
        })}
        label="Nicole Parker"
        caption="Saves the contact"
      />
      <QrCode
        value={qrText.email({ to: "help@example.com", subject: "Bay 4" })}
        label="Report a Problem"
        caption="Writes an email"
      />
    </div>
  );
}
