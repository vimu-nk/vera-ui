import { Folder, Plus } from "@phosphor-icons/react";
import { Button, Icon, IconButton, SecondaryNavigation, Tree } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [folder, setFolder] = useState<string | null>("invoices");
  return (
    <div className="flex h-96 max-md:block">
      <SecondaryNavigation
        title="Folders"
        current={folder}
        collapsible
        rail={<IconButton icon={Folder} label="All Folders" />}
      >
        <Button size="sm" variant="secondary" startIcon={<Icon icon={Plus} />}>
          Add Folder
        </Button>
        <Tree
          label="All Folders"
          className="mt-3"
          selected={folder}
          onSelectedChange={setFolder}
          items={[
            { id: "invoices", label: "Invoices", icon: Folder },
            { id: "contracts", label: "Contracts", icon: Folder },
          ]}
        />
      </SecondaryNavigation>
      <p className="flex-1 p-6 type-body-01">You are looking at {folder}.</p>
    </div>
  );
}
