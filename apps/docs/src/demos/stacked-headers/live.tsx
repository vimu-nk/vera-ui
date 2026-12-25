import { ItemList, StackedHeaders, StackedSection } from "@vera-ui/react";

const branches = [
  {
    name: "New York",
    teams: [
      ["Finance", ["Arthur Reed", "Nicole Parker", "Karen Doyle", "Roger Bennett"]],
      ["IT", ["Grace Oakley", "Simon Webb", "Helen Marsh"]],
    ],
  },
  {
    name: "Albany",
    teams: [
      ["Warehouse", ["Tom Beckett", "Isabel Shaw", "Kevin Mason", "Penny Selby"]],
      ["Transport", ["Scott Foster", "Diana Holt", "Craig Allen", "Megan Ingram"]],
    ],
  },
] as const;

export default function Example() {
  return (
    <div className="overflow-clip rounded-box border border-box-border bg-box-background">
      <StackedHeaders label="People by Branch" maxHeight="20rem" progress headingLevel={3}>
        {branches.map((branch) => (
          <StackedSection key={branch.name} title={branch.name}>
            {branch.teams.map(([team, names]) => (
              <StackedSection key={team} title={team} note={`${names.length} people`}>
                <ItemList label={team} items={names.map((name) => ({ id: name, title: name }))} />
              </StackedSection>
            ))}
          </StackedSection>
        ))}
      </StackedHeaders>
    </div>
  );
}
