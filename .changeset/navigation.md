---

## "@vera-ui/react": minor

- Breadcrumbs levels take `onClick` in place of `href`, for folders without an address.
- Secondary Navigation holds other content than pages, folds to a rail with `collapsible`, and stays in view inside App Shell.
- `Page` takes `width="edge"` for a map or a video that touches every edge.
- App Shell opens a page at the section named in its address.
- Saved navigation, tables and lists no longer cause a hydration error on pages made on a server.
- Pagination takes `rowsOnPage`, for a short last page when nobody knows the total.
