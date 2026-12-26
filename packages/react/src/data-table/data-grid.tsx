import { Copy, Eraser, RowsPlusBottom } from "@phosphor-icons/react";
import type { ReactElement } from "react";
import { Icon } from "../icon/icon";
import { useCount } from "../lib/count";
import { useWords } from "../lib/use-words";
import { MenuItem, MenuSeparator } from "../menu/menu";
import { type DataTableProps, TableFrame } from "./data-table";
import { useGrid } from "./use-grid";
import { dataGridWords } from "./words";

export interface DataGridProps<Row extends object>
  extends Omit<DataTableProps<Row>, "onOpenRow" | "renderDetail"> {}

/**
 * A Data Table that works like a spreadsheet, for people who enter a lot: arrow keys between
 * cells, ranges, copy and paste with Excel, fill down and undo. Give the table `editing` and mark
 * columns with `edit`. For changing a value now and then, a Data Table is calmer.
 */
export function DataGrid<Row extends object>({
  rowMenu = true,
  ...props
}: DataGridProps<Row>): ReactElement {
  const write = useCount();
  const words = useWords("dataGrid", dataGridWords);
  const grid = useGrid(props.table);
  const cellItems = () => {
    const { cells, rows, editable } = grid.chosen();
    if (cells === 0) return null;
    return (
      <>
        {cells > 1 && (
          <MenuItem icon={<Icon icon={Copy} />} shortcut={["Ctrl", "C"]} onClick={grid.copy}>
            {words.copy(cells, write(cells))}
          </MenuItem>
        )}
        {editable && (
          <>
            <MenuItem
              icon={<Icon icon={RowsPlusBottom} />}
              shortcut={["Ctrl", "D"]}
              onClick={grid.fillDown}
            >
              {rows === 1 ? words.fillFromAbove : words.fillDown}
            </MenuItem>
            <MenuItem icon={<Icon icon={Eraser} />} shortcut={["Delete"]} onClick={grid.clear}>
              {words.clear(cells, write(cells))}
            </MenuItem>
          </>
        )}
        {(cells > 1 || editable) && <MenuSeparator />}
      </>
    );
  };
  return <TableFrame {...props} rowMenu={rowMenu} grid={{ ...grid.driver, menu: cellItems }} />;
}
