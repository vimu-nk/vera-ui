import { QrCode } from "@vera-ui/barcodes";

export default function Example() {
  return (
    <QrCode
      value="https://example.com/tickets/4821"
      label="Ticket for Nicole"
      caption="Opens the ticket"
      size={200}
      actions
    />
  );
}
