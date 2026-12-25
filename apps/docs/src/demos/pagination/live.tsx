import { Pagination } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [page, setPage] = useState(3);
  return (
    <Pagination page={page} onPageChange={setPage} pageSize={20} total={1284} noun="invoices" />
  );
}
