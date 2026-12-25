import { Pagination } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(25);
  return (
    <Pagination
      page={page}
      onPageChange={setPage}
      pageSize={size}
      pageSizes={[25, 50, 100]}
      onPageSizeChange={(next) => {
        setSize(next);
        setPage(1);
      }}
      total={1284}
      noun="invoices"
    />
  );
}
