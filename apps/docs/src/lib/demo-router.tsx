import { type LinkComponent, LinkProvider, SideNavigationProvider } from "@vera-ui/react";
import { createContext, type ReactElement, type ReactNode, use, useMemo, useState } from "react";
import { pages } from "./pages";

const Place = createContext<{ path: string | null; go: (path: string) => void }>({
  path: null,
  go: () => undefined,
});

/**
 * The address inside an example. The examples import it from "your-router", which stands for
 * the router of the reader's own app.
 */
export function usePathname(start = "/orders"): string {
  return use(Place).path ?? start;
}

const real = (href: string) => pages.some(({ url }) => url === href.split("#")[0]);

/**
 * A small router around every example, so a navigation in it works and nobody leaves the page
 * by trying it. Links to a page of this website still go there.
 */
export function DemoRouter({
  outside: Outside,
  children,
}: {
  outside?: LinkComponent;
  children: ReactNode;
}): ReactElement {
  const [path, go] = useState<string | null>(null);
  const DemoLink = useMemo((): LinkComponent => {
    return ({ href = "/", onClick, ...rest }) =>
      Outside && real(href) ? (
        <Outside href={href} onClick={onClick} {...rest} />
      ) : (
        <a
          href={href}
          onClick={(event) => {
            onClick?.(event);
            event.preventDefault();
            go(href);
          }}
          {...rest}
        />
      );
  }, [Outside]);
  const place = useMemo(() => ({ path, go }), [path]);
  return (
    <Place value={place}>
      <LinkProvider component={DemoLink}>
        {/* Its own navigation state, or an example would fold the navigation of this website. */}
        <SideNavigationProvider shortcut={null}>{children}</SideNavigationProvider>
      </LinkProvider>
    </Place>
  );
}
