import {
  EmptyState,
  SearchHighlight,
  SearchInput,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@vera-ui/react";
import { useState } from "react";

const WORDS: [use: string, not: string, note: string][] = [
  ["About", "Approximately, circa", ""],
  ["Add", "Insert, append, attach", "Puts something into a list that exists"],
  ["Archive", "Deactivate, retire", "Out of the way, and can come back"],
  ["Ask for Access", "Request permission", ""],
  ["Cancel", "Abort, dismiss", "Leaves a task without keeping it"],
  ["Choose", "Select, pick, click", "Also right for a keyboard or a thumb"],
  ["Copy", "Duplicate, clone", ""],
  ["Decline", "Reject, deny", "Kinder, and just as clear"],
  ["Delete", "Erase, destroy, purge", "The thing is gone"],
  ["Discard", "Revert, reset, undo all", "Throws away changes that aren't saved"],
  ["Download", "Save as, get", "A file lands on the device"],
  ["Edit", "Modify, amend, update", ""],
  ["Enter", "Input, type in, key in", "For fields that people write in"],
  ["Export", "Extract, dump", "Download, with a choice of formats"],
  ["Help", "Support, assistance, FAQ", ""],
  ["Late", "Delinquent, past due", "Overdue for money, Delayed for vans and ships"],
  ["New", "Create", "On the button that starts one: New Invoice"],
  ["Open", "Launch, view", ""],
  ["People", "Users, resources, headcount", ""],
  ["Remove", "Detach, unlink", "Out of this group, and still there elsewhere"],
  ["Settings", "Preferences, configuration", ""],
  ["Sign In", "Log in, login", ""],
  ["Something Went Wrong", "Oops, fatal error", "Only if you really don't know more"],
  ["Start", "Initiate, commence", ""],
  ["Stop", "Terminate, kill", ""],
  ["Try Again", "Reload, resend", "Retry, where there is little room"],
  ["Turn On, Turn Off", "Enable, disable", ""],
  ["Use", "Utilize, leverage", ""],
  ["Waiting", "Pending, queued", "Say for whom: Waiting for Grace"],
];

export default function Example() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = WORDS.filter((row) => row.join(" ").toLowerCase().includes(needle));
  return (
    <div className="grid min-h-96 content-start gap-4">
      <SearchInput
        aria-label="Look for a Word"
        placeholder="Try the word you were about to use"
        className="max-w-sm"
        value={query}
        onValueChange={setQuery}
      />
      {found.length > 0 ? (
        <Table label="Words" hideLabel maxHeight={420}>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Use</TableHeaderCell>
              <TableHeaderCell>Instead Of</TableHeaderCell>
              <TableHeaderCell>Good to Know</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {found.map(([use, not, note]) => (
              <TableRow key={use}>
                <TableHeaderCell scope="row">
                  <SearchHighlight text={use} query={query} />
                </TableHeaderCell>
                <TableCell>
                  <SearchHighlight text={not} query={query} />
                </TableCell>
                <TableCell>{note}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyState kind="no-results" size="sm" headingLevel={4} title="Not in the List">
          Then it may be fine. Say it out loud to somebody who doesn't know the app.
        </EmptyState>
      )}
    </div>
  );
}
