// The player icons, as React elements for the glass buttons. The glass sizes
// them; they only set their shape and take the text colour.

import type { ReactElement } from "react";
import type { IconName } from "./api.ts";

const PATHS: Record<IconName, string> = {
  first: "M6 5h2v14H6zM20 5v14L9 12z",
  prev: "M17 5v14L6 12z",
  play: "M7 4v16l13-8z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  next: "M7 5v14l11-7z",
  last: "M16 5h2v14h-2zM4 5v14l11-7z",
};

export function icon(name: IconName): ReactElement {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
