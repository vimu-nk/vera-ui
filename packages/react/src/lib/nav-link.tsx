import {
  type ComponentProps,
  type ComponentType,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from "react";

/** Your router's link, taking `href` like a normal `<a>`. */
export type LinkComponent = ComponentType<ComponentProps<"a">>;

export const LinkContext = createContext<LinkComponent | null>(null);

export interface LinkProviderProps {
  /**
   * The link every Vera part should use, so pages change without a full reload. For a router
   * that takes `to`, wrap it once:
   * `const RouterLink = ({ href, ...rest }) => <Link to={href} {...rest} />`.
   */
  component: LinkComponent;
  children: ReactNode;
}

/** Put once near the root of an app, so all navigation goes through the app's router. */
export function LinkProvider({ component, children }: LinkProviderProps): ReactElement {
  return <LinkContext.Provider value={component}>{children}</LinkContext.Provider>;
}

/** Links that leave the app, or start a mail or a call, never go through the router. */
export function isAppHref(href: string | undefined): boolean {
  return Boolean(href) && !/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href as string);
}

/** The anchor behind every navigation part: the app's router link when there is one. */
export function NavAnchor(props: ComponentProps<"a">): ReactElement {
  const Router = useContext(LinkContext);
  if (Router && isAppHref(props.href) && props.target !== "_blank") return <Router {...props} />;
  return <a {...props} />;
}
