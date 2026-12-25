import { Pagination, type PaginationProps } from "@vera-ui/react";
import { useState } from "react";
import { expect, screen, userEvent } from "storybook/test";
import preview from "../../.storybook/preview";

const meta = preview.meta({
  title: "Navigation/Pagination",
  component: Pagination,
  parameters: { layout: "padded" },
});

function Demo(props: Partial<PaginationProps>) {
  const [page, setPage] = useState(props.page ?? 1);
  const [size, setSize] = useState(props.pageSize ?? 25);
  return (
    <Pagination
      total={1240}
      noun="invoices"
      {...props}
      page={page}
      pageSize={size}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setSize(next);
        setPage(1);
      }}
    />
  );
}

/** Which rows are on screen, how many per page, and the pages. */
export const Default = meta.story({
  render: () => <Demo pageSizes={[25, 50, 100]} />,
  play: async () => {
    await userEvent.click(screen.getByRole("button", { name: "Page 4" }));
    await expect(screen.getByText("76–100")).toBeVisible();
    await userEvent.click(screen.getByRole("button", { name: "Forward Five Pages" }));
    await expect(screen.getByRole("button", { name: "Page 9" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await userEvent.click(screen.getByRole("button", { name: "Next Page" }));
    await expect(screen.getByRole("button", { name: "Page 10" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  },
});

/** When counting every row would be too slow, it only knows whether there is a next page. */
export const UnknownTotal = meta.story({
  render: () => <Demo total={undefined} hasNext noun="log entries" page={3} />,
});

/** The last page: Next stays reachable but does nothing. */
export const LastPage = meta.story({
  render: () => <Demo page={5} total={118} noun="students" />,
  play: async () => {
    await expect(screen.getByRole("button", { name: "Next Page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await expect(screen.getByText("101–118")).toBeVisible();
  },
});

/** Pages with their own addresses, to share or open in a new tab. */
export const AsLinks = meta.story({
  render: () => <Demo hrefFor={(page) => `#page-${page}`} page={2} total={200} />,
  play: async () => {
    await expect(screen.getByRole("link", { name: "Page 3" })).toHaveAttribute("href", "#page-3");
  },
});
