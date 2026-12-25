import { UserPlus } from "@phosphor-icons/react";
import { type PanelOption, Person, SelectPanel } from "@vera-ui/react";
import { useRef, useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import preview from "../../.storybook/preview";
import { team } from "../data-display/data";

const meta = preview.meta({
  title: "Data Table/Select Panel",
  component: SelectPanel,
  args: { label: "Assignees", items: [] },
});

const people: PanelOption[] = [
  ...team,
  { name: "Steven Wilkinson", description: "Driver" },
  { name: "Frances Richards", description: "Dispatcher" },
  { name: "Angela Nightingale", description: "Accountant" },
].map((person) => ({ value: person.name, label: person.name, description: person.description }));
const image = (name: string) => team.find((person) => person.name === name)?.image;
const draw = (option: PanelOption) => (
  <Person
    size="sm"
    name={option.label}
    description={option.description}
    image={image(option.value)}
  />
);

const onValueChange = fn();
/** Check several, type to find. What was chosen before comes first when it opens. */
export const Default = meta.story({
  render: () => (
    <SelectPanel
      label="Assignees"
      icon={UserPlus}
      items={people}
      defaultValue={["Frances Richards"]}
      renderItem={draw}
      onValueChange={onValueChange}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Assignees/ }));
    const page = within(document.body);
    const options = await page.findAllByRole("option");
    await expect(options[0]).toHaveTextContent("Frances Richards");
    await userEvent.type(page.getByRole("combobox"), "roger");
    await waitFor(() => expect(page.getAllByRole("option")).toHaveLength(1));
    await userEvent.keyboard("{Enter}");
    await expect(onValueChange).toHaveBeenLastCalledWith(["Frances Richards", "Roger Bennett"]);
    // It stays open for the next one.
    await expect(page.getByRole("dialog")).toBeVisible();
  },
});

/** For one choice. It closes as soon as people pick. */
export const ChooseOne = meta.story({
  render: () => (
    <SelectPanel
      label="Site"
      multiple={false}
      items={["New York", "Baltimore", "Albany", "Hartford"].map((site, i) => ({
        value: site,
        label: site,
        count: 42 - i * 9,
      }))}
    />
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Site" }));
    const page = within(document.body);
    await userEvent.click(await page.findByRole("option", { name: /Baltimore/ }));
    await waitFor(() => expect(page.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("button", { name: /Site\s*Baltimore/ })).toBeVisible();
  },
});

function Remote() {
  const [items, setItems] = useState(people.slice(0, 5));
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  return (
    <SelectPanel
      label="Followers"
      searchable
      items={items}
      loading={loading}
      renderItem={draw}
      onSearch={(query) => {
        setLoading(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          setItems(
            people.filter((person) => person.label.toLowerCase().includes(query.toLowerCase())),
          );
          setLoading(false);
        }, 400);
      }}
    />
  );
}
/** Searches a long list on the server while people type. */
export const ServerSearch = meta.story({
  render: () => <Remote />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Followers" }));
    const page = within(document.body);
    await userEvent.type(await page.findByRole("combobox"), "frances");
    await waitFor(() => expect(page.getAllByRole("option")).toHaveLength(1), { timeout: 3000 });
  },
});
