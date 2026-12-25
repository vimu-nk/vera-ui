/// <reference types="vite/client" />
declare module "virtual:site" {
  export const pages: import("../build/site").PageInfo[];
}
declare module "virtual:search" {
  export const entries: import("../build/site").SearchEntry[];
}
declare module "virtual:tokens" {
  export const tokens: import("../build/tokens").TokenRow[];
}
declare module "virtual:groups" {
  export const groups: import("../build/groups").PartGroup[];
  export const styles: import("../build/groups").GroupStyles;
}
