import { Combobox, Field } from "@vera-ui/react";
import { useRef, useState } from "react";

const CITIES = [
  "Austin",
  "Columbus",
  "Boston",
  "Atlantic City",
  "Raleigh",
  "Denver",
  "Albany",
  "New York",
  "Seattle",
];
const search = async (query: string) => {
  await new Promise((done) => setTimeout(done, 700));
  return CITIES.filter((city) => city.toLowerCase().includes(query.toLowerCase()));
};

export default function Example() {
  const [cities, setCities] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const latest = useRef("");
  const find = async (query: string) => {
    latest.current = query;
    setLoading(true);
    const found = await search(query);
    // An older answer that arrives late must not replace a newer one.
    if (latest.current !== query) return;
    setCities(found);
    setLoading(false);
  };
  return (
    <Field label="Delivery City" className="w-72">
      <Combobox
        placeholder="Type a City"
        filter={null}
        loading={loading}
        onInputValueChange={find}
        items={cities.map((city) => ({ value: city, label: city }))}
      />
    </Field>
  );
}
