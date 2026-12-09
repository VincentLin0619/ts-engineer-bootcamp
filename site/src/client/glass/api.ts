// The contract between the site's plain DOM code and the glass controls.
//
// The glass controls are Liquid Glass UI components (React), copied verbatim
// into ../liquid-glass/. The site's own type check reads only this file:
// `#glass` resolves here for types and to index.tsx for the bundle (see the
// "imports" field of package.json), so the library is type-checked on its
// own, with its own settings (glass/tsconfig.json).

export type IconName = "first" | "prev" | "play" | "pause" | "next" | "last";

export type ButtonSize = "sm" | "md" | "lg";

export type Material = "clear" | "tinted";

/** A glass button the plain code can still drive like a button. */
export interface GlassControl {
  /** The element to put in the page; it holds the control. */
  readonly host: HTMLElement;
  /** The real button inside, for attributes React does not manage. */
  readonly element: HTMLButtonElement;
  disabled: boolean;
  /** Replaces the text. */
  label: string;
  /** Swaps the icon and the accessible name together. */
  setIcon(icon: IconName, label: string): void;
  addEventListener(type: "click", listener: (event: MouseEvent) => void): void;
  focus(): void;
}

export interface ButtonSpec {
  label?: string;
  icon?: IconName;
  /** The accessible name of an icon alone. */
  ariaLabel?: string;
  title?: string;
  material?: Material;
  size?: ButtonSize;
  /** Extra classes on the glass, such as the tint of a tinted button. */
  className?: string;
  type?: "button" | "submit";
}

export interface GroupItemSpec {
  icon: IconName;
  label: string;
}

/** Related icon buttons in one body of glass, such as a player's transport. */
export interface GlassGroup<K extends string> {
  readonly host: HTMLElement;
  readonly items: Record<K, GlassControl>;
}

export interface TabsSpec<V extends string> {
  options: readonly { value: V; label: string }[];
  value: V;
  ariaLabel: string;
  onChange: (value: V) => void;
}

export interface GlassTabs<V extends string> {
  readonly host: HTMLElement;
  value: V;
}

export interface SliderSpec {
  label: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}

export interface GlassSlider {
  readonly host: HTMLElement;
  max: number;
  value: number;
}

export interface InputSpec {
  name: string;
  value: string;
}

export interface GlassApi {
  button(spec: ButtonSpec): GlassControl;
  group<K extends string>(
    items: Record<K, GroupItemSpec>,
    ariaLabel: string,
  ): GlassGroup<K>;
  tabs<V extends string>(spec: TabsSpec<V>): GlassTabs<V>;
  slider(spec: SliderSpec): GlassSlider;
  /** A text field; the native input inside keeps the name a form reads. */
  input(spec: InputSpec): HTMLElement;
  /**
   * Puts a glass button in place of a button or link written in the page's
   * HTML, keeping its attributes and content. Run it before any listener is
   * added to the element.
   */
  upgrade(
    element: HTMLAnchorElement | HTMLButtonElement,
    spec: Pick<ButtonSpec, "material" | "size" | "className">,
  ): HTMLElement;
  /**
   * Shows a glass checkbox for a native one. The native box stays in the
   * page, hidden, and keeps the state: the glass follows its `change`
   * events and sends its own clicks back as `change` events.
   */
  checkbox(input: HTMLInputElement, size: "sm" | "md"): void;
}

export declare const glass: GlassApi;
