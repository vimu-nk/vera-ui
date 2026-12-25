import { LinkProvider } from "@vera-ui/react";
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";

/** A tiny in-memory router, so links in the stories change the page without leaving it. */
const GoContext = createContext<(path: string) => void>(() => {});

function StoryLink({ href, onClick, children, ...rest }: ComponentProps<"a">): ReactElement {
  const go = useContext(GoContext);
  return (
    <a
      {...rest}
      href={`#${href}`}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        if (href) go(href);
      }}
    >
      {children}
    </a>
  );
}

export function StoryRouter({
  start,
  children,
}: {
  start: string;
  children: (path: string, go: (path: string) => void) => ReactNode;
}): ReactElement {
  const [path, setPath] = useState(start);
  const go = useMemo(() => (next: string) => setPath(next), []);
  return (
    <GoContext.Provider value={go}>
      <LinkProvider component={StoryLink}>{children(path, go)}</LinkProvider>
    </GoContext.Provider>
  );
}
