import { LocationPicker } from "@vera-ui/maps";
import { expect, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { settled } from "../layout/settled";
import { findAddress, nameSpot, towns } from "./data-maps";
import { northeast } from "./data-northeast";

const meta = preview.meta({
  title: "Projects, People and Places/Location Picker",
  component: LocationPicker,
  parameters: { layout: "padded" },
  decorators: [
    (Part) => (
      <div className="max-w-xl">
        <Part />
      </div>
    ),
  ],
});

const shared = { names: towns, land: northeast, center: [-74, 41.9] as const, zoom: 5 };

/**
 * Type "lake" and choose an address, press a spot on the map, or drag the pin. The address search
 * is the app's own; this one knows six addresses.
 */
export const DeliveryAddress = meta.story({
  render: () => (
    <LocationPicker
      {...shared}
      label="Delivery Address"
      onSearch={findAddress}
      onDescribe={nameSpot}
      useMyLocation
      name="address"
      height={360}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByRole("combobox", { name: "Delivery Address" }), "lake");
    const option = await within(document.body).findByRole("option", { name: /48 Lake Avenue/ });
    await waitFor(() => expect(option).toBeVisible());
    await userEvent.click(option);
    const pin = await canvas.findByRole("button", { name: /Pin at 48 Lake Avenue/ });
    await expect(canvasElement.querySelector("input[name=address]")).toHaveValue("42.663,-73.772");
    // The map flies to it first.
    await new Promise((done) => setTimeout(done, 1800));
    pin.focus();
    await userEvent.keyboard("{ArrowRight}");
    await waitFor(() =>
      expect(canvasElement.querySelector("input[name=address]")).not.toHaveValue("42.663,-73.772"),
    );
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /Pin at Center of Albany/ })).toBeInTheDocument(),
    );
    await settled();
  },
});

/** Without an address search, for a meeting point in a field or a spot at sea. */
export const OnlyTheMap = meta.story({
  render: () => (
    <LocationPicker
      {...shared}
      label="Where It Happened"
      defaultValue={{ at: [-74.6, 43.3] }}
      height={320}
    />
  ),
});

export const Disabled = meta.story({
  render: () => (
    <LocationPicker
      {...shared}
      label="Delivery Address"
      onSearch={findAddress}
      defaultValue={{ at: [-73.772, 42.663], address: "48 Lake Avenue" }}
      disabled
      height={260}
    />
  ),
});
