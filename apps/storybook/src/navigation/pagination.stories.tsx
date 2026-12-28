import { Pagination, type PaginationProps } from "@vera-ui/react";
import { useState } from "react";
import { expect, fn, screen, userEvent } from "storybook/test";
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

/** A long list has buttons to both ends, and a box to type a page in. */
export const JumpToAPage = meta.story({
  render: () => <Demo />,
  play: async () => {
    const at = (page: number) =>
      expect(screen.getByRole("button", { name: `Page ${page}` })).toHaveAttribute(
        "aria-current",
        "page",
      );
    await expect(screen.getByRole("button", { name: "First Page" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await userEvent.click(screen.getByRole("button", { name: "Last Page" }));
    await at(50);
    await userEvent.click(screen.getByRole("button", { name: "First Page" }));
    await at(1);
    const box = screen.getByRole("textbox", { name: "Go to Page" });
    await userEvent.click(box);
    await userEvent.keyboard("23{Enter}");
    await at(23);
    await expect(box).toHaveValue("23");
    // Past the end means the last page, also when people leave without Enter.
    await userEvent.clear(box);
    await userEvent.type(box, "999");
    await userEvent.tab();
    await at(50);
    // Nothing that makes sense, or Escape, changes nothing.
    await userEvent.clear(box);
    await userEvent.type(box, "abc{Enter}");
    await expect(box).toHaveValue("50");
    await userEvent.type(box, "7{Escape}");
    await userEvent.tab();
    await at(50);
  },
});

/** Both can go, for a calmer list. */
export const WithoutJumps = meta.story({
  render: () => <Demo firstLast={false} pageBox={false} />,
  play: async () => {
    await expect(screen.queryByRole("button", { name: "Last Page" })).toBeNull();
    await expect(screen.queryByRole("textbox")).toBeNull();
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
    // Typing a page opens its address too. A test page can't go anywhere, so the link is caught.
    const opened = fn();
    const stay = (event: MouseEvent) => {
      event.preventDefault();
      opened((event.target as Element).closest("a")?.getAttribute("href"));
    };
    const box = screen.getByRole("textbox", { name: "Go to Page" });
    await userEvent.click(box);
    document.addEventListener("click", stay);
    await userEvent.keyboard("6{Enter}");
    document.removeEventListener("click", stay);
    await expect(opened).toHaveBeenCalledExactlyOnceWith("#page-6");
    await expect(box).toHaveValue("6");
  },
});

/** Nobody counted the rows. A short last page says how many it has, or shows no range. */
export const ShortLastPage = meta.story({
  render: () => (
    <div className="flex flex-col gap-4">
      <Pagination aria-label="Counted" page={2} pageSize={20} hasNext={false} rowsOnPage={3} />
      <Pagination aria-label="Not Counted" page={2} pageSize={20} hasNext={false} />
    </div>
  ),
  play: async () => {
    await expect(screen.getByText("21–23")).toBeVisible();
    await expect(screen.queryByText("21–40")).toBeNull();
  },
});
