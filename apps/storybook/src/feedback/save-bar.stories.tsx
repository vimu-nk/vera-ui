import { Field, SaveBar, Switch, TextInput } from "@vera-ui/react";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import preview from "../../.storybook/preview";

const saved = { name: "Bay 4", capacity: "2", bookable: true };

function Settings() {
  const [values, setValues] = useState(saved);
  const [base, setBase] = useState(saved);
  const [saving, setSaving] = useState(false);
  const changes = (Object.keys(base) as (keyof typeof base)[]).filter(
    (k) => values[k] !== base[k],
  ).length;
  return (
    <div className="flex min-h-[26rem] w-[32rem] max-w-full flex-col gap-4 p-6">
      <h2 className="type-heading-03">Bay Settings</h2>
      <Field label="Bay Name">
        <TextInput
          value={values.name}
          onChange={(e) => setValues({ ...values, name: e.target.value })}
        />
      </Field>
      <Field label="Vehicles at Once">
        <TextInput
          inputMode="numeric"
          width={4}
          value={values.capacity}
          onChange={(e) => setValues({ ...values, capacity: e.target.value })}
        />
      </Field>
      <Switch
        label="Bookable Online"
        checked={values.bookable}
        onCheckedChange={(bookable) => setValues({ ...values, bookable })}
      />
      <SaveBar
        dirty={changes > 0}
        changes={changes}
        saving={saving}
        onDiscard={() => setValues(base)}
        onSave={() => {
          setSaving(true);
          setTimeout(() => {
            setBase(values);
            setSaving(false);
          }, 300);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: "Feedback/Save Bar",
  component: SaveBar,
  parameters: { layout: "fullscreen" },
  args: { dirty: true, onSave: () => {}, onDiscard: () => {} },
});

export const Default = meta.story({
  name: "On a Settings Form",
  render: () => <Settings />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.queryByRole("region", { name: "Unsaved Changes" })).toBeNull();
    await userEvent.type(canvas.getByLabelText("Bay Name"), " North");
    await expect(canvas.getByRole("region", { name: "Unsaved Changes" })).toHaveTextContent(
      "1 unsaved change.",
    );
    await userEvent.click(canvas.getByRole("button", { name: /Discard/ }));
    await expect(canvas.queryByRole("region", { name: "Unsaved Changes" })).toBeNull();
    await userEvent.click(canvas.getByRole("switch", { name: "Bookable Online" }));
    await userEvent.click(canvas.getByRole("button", { name: /Save Changes/ }));
    await waitFor(() =>
      expect(canvas.queryByRole("region", { name: "Unsaved Changes" })).toBeNull(),
    );
  },
});
