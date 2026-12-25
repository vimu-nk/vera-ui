import { FileCsv, FilePdf, FileXls } from "@phosphor-icons/react";
import { Icon, MenuButton, MenuItem } from "@vera-ui/react";

export default function Example() {
  return (
    <MenuButton label="Export">
      <MenuItem icon={<Icon icon={FileXls} />}>Excel Workbook</MenuItem>
      <MenuItem icon={<Icon icon={FileCsv} />}>CSV</MenuItem>
      <MenuItem icon={<Icon icon={FilePdf} />}>PDF Report</MenuItem>
    </MenuButton>
  );
}
