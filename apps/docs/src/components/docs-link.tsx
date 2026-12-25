import { Link as RouterLink } from "@tanstack/react-router";
import type { LinkComponent } from "@vera-ui/react";
import { createContext, useContext } from "react";

/** The page in an address, without what follows ? or #, and without the last slash. */
export const pathIn = (address: string) => address.replace(/[?#].*$/, "").replace(/\/$/, "");

/** Says where somebody is going, before the page is there. */
export const GoingContext = createContext<(path: string) => void>(() => {});

/** Every link in every Vera part goes through the router, so pages change without a reload. */
export const DocsLink: LinkComponent = ({ href = "/", onClick, ...rest }) => {
  const going = useContext(GoingContext);
  const [to, hash] = href.split("#");
  return (
    <RouterLink
      {...rest}
      to={to}
      hash={hash}
      preload="intent"
      // Only the page itself is the current one, and not also the section it is in.
      activeOptions={{ exact: true }}
      onClick={(event) => {
        onClick?.(event);
        const newTab = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
        if (!event.defaultPrevented && !newTab) going(pathIn(to ?? ""));
      }}
    />
  );
};
