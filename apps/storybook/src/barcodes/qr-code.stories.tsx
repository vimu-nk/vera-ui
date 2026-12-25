import { QrCode, qrText } from "@vera-ui/barcodes";
import { Field, TextInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { mark } from "./data";

const meta = preview.meta({
  title: "Barcodes and Labels/QR Code",
  component: QrCode,
  args: { value: "https://example.com/tickets/4821", label: "Ticket for Nicole" },
});

/** Point a phone at it. Copy and Download give a sharp picture for a document or a poster. */
export const Overview = meta.story({
  render: () => (
    <QrCode
      value="https://example.com/tickets/4821"
      label="Ticket for Nicole"
      caption="Opens the ticket"
      size={200}
      actions
    />
  ),
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Download" }));
    await waitFor(() =>
      expect(screen.getByRole("menuitem", { name: "Picture (PNG)" })).toBeVisible(),
    );
    await userEvent.keyboard("{Escape}");
    await settled();
  },
});

/** The code repairs itself around the logo, which never covers too much of it. */
export const WithALogo = meta.story({
  name: "With a Logo",
  render: () => (
    <QrCode
      value="https://example.com"
      label="Vera Works"
      logo={mark}
      size={200}
      caption="Vera Works"
    />
  ),
});

/** Phones understand these texts on their own: join the network, save the contact, write the email. */
export const WhatItCanDo = meta.story({
  name: "What It Can Do",
  render: () => (
    <div className="flex flex-wrap gap-6">
      <QrCode
        value={qrText.wifi({ network: "Vera Guests", password: "new-york-2026" })}
        label="Guest Network"
        caption="Joins the guest network"
      />
      <QrCode
        value={qrText.contact({
          name: "Nicole Parker",
          company: "Lansdowne Traders",
          role: "Finance Manager",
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
  ),
});

/** Change the text, and the new code fades in. */
export const WhileTyping = meta.story({
  name: "While Typing",
  render: function Typing() {
    const [text, setText] = useState("https://example.com/menu");
    return (
      <div className="flex w-80 flex-col gap-4">
        <Field label="Link">
          <TextInput value={text} onValueChange={setText} />
        </Field>
        <QrCode value={text} label="Your Link" size={200} />
      </div>
    );
  },
  play: async () => {
    await userEvent.clear(screen.getByLabelText("Link"));
    await expect(screen.getByText(/nothing to put in the code/)).toBeVisible();
    await userEvent.type(screen.getByLabelText("Link"), "https://example.com");
    await settled();
  },
});
