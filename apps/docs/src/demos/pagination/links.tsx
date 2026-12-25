import { Pagination } from "@vera-ui/react";

export default function Example() {
  return (
    <Pagination
      page={2}
      pageSize={20}
      total={96}
      noun="drivers"
      hrefFor={(page) => `/drivers?page=${page}`}
    />
  );
}
