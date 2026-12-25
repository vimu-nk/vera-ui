import { WorkspaceTabs } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [tabs, setTabs] = useState([
    { id: "all", label: "All Orders", fixed: true },
    { id: "4471", label: "Order 4471", dirty: true },
    { id: "4468", label: "Order 4468" },
  ]);
  const [current, setCurrent] = useState<string | null>("4468");
  return (
    <WorkspaceTabs
      className="w-[36rem] max-w-full"
      tabs={tabs}
      current={current}
      onSelect={setCurrent}
      onClose={(ids, next) => {
        setTabs(tabs.filter((tab) => !ids.includes(tab.id)));
        if (next) setCurrent(next);
      }}
      onNew={() => {
        const id = `${4472 + tabs.length}`;
        setTabs([...tabs, { id, label: `Order ${id}` }]);
        setCurrent(id);
      }}
      newLabel="Open Another Order"
    />
  );
}
