import { Pagination } from "@vera-ui/react";
import { useState } from "react";

export default function Example() {
  const [page, setPage] = useState(1);
  return (
    <Pagination
      page={page}
      onPageChange={setPage}
      pageSize={50}
      hasNext={page < 9}
      rowsOnPage={page < 9 ? 50 : 12}
      noun="scans"
    />
  );
}
