import type { HTMLAttributes } from "react";

export type HtmxAttrs = {
  "hx-get"?: string;
  "hx-post"?: string;
  "hx-target"?: string;
  "hx-swap"?: string;
  "hx-trigger"?: string;
  "hx-vals"?: string;
  "hx-sync"?: string;
  "hx-disabled-elt"?: string;
  "hx-on--after-request"?: string;
  "hx-on--after-settle"?: string;
  "hx-on--response-error"?: string;
};

export function htmxAttrs<T extends HTMLElement>(attrs: HtmxAttrs): HTMLAttributes<T> {
  return attrs as HTMLAttributes<T>;
}
