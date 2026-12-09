// Glass controls for the plain DOM code: each control is a small React root
// (an island) holding one Liquid Glass UI component. The components in
// ../liquid-glass/ are the library's files, copied verbatim; everything the
// site adds lives here and in glass.css.

import "./glass.css";

import type { ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { Checkbox } from "../liquid-glass/controls/Checkbox";
import { RangeSlider } from "../liquid-glass/controls/RangeSlider";
import { Switch } from "../liquid-glass/controls/Switch";
import { GlassActionButton } from "../liquid-glass/glass-action-button";
import { GlassButton } from "../liquid-glass/glass-button";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from "../liquid-glass/glass-button-group";
import { GlassCard } from "../liquid-glass/glass-card";
import {
  createAlertDialogController,
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "../liquid-glass/glass-dialog";
import { GlassInput } from "../liquid-glass/glass-input";
import { GlassTabs } from "../liquid-glass/glass-tabs";
import type {
  ActionSpec,
  ButtonSpec,
  ConfirmSpec,
  GlassApi,
  GlassControl,
  GlassGroup,
  GlassSlider,
  GlassTabs as GlassTabsHandle,
  GlassToggle,
  GroupItemSpec,
  IconName,
  InputSpec,
  SliderSpec,
  TabsSpec,
  ToggleSpec,
} from "./api.ts";
import { icon } from "./icons.tsx";

// --- islands -----------------------------------------------------------------

/** A host element for one island. It lays out as its content would. */
function island(className: string): HTMLElement {
  const host = document.createElement("span");
  host.className = `lg-island ${className}`;
  return host;
}

/**
 * Renders `view` into `host` now (the plain code may measure or focus the
 * control right away) and returns a function that renders it again.
 */
function mount(host: HTMLElement, view: () => ReactNode): () => void {
  const root = createRoot(host);
  const render = (): void => {
    flushSync(() => root.render(view()));
  };
  render();
  return render;
}

/** Colours the canvas controls take: a hex value, not a CSS variable. */
function accent(): string {
  return (
    getComputedStyle(document.documentElement)
      .getPropertyValue("--accent")
      .trim() || "#286983"
  );
}

// Controls that take a colour are drawn again when the theme changes.
const themed = new Set<() => void>();
new MutationObserver(() => {
  for (const render of themed) render();
}).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["data-theme"],
});

// --- buttons -------------------------------------------------------------------

type ButtonState = {
  label: string;
  icon: IconName | undefined;
  ariaLabel: string | undefined;
  title: string | undefined;
  disabled: boolean;
};

/** Wraps a rendered button so the plain code can drive it like one. */
function control(
  state: ButtonState,
  host: HTMLElement,
  find: () => HTMLButtonElement,
  render: () => void,
  listeners: ((event: MouseEvent) => void)[],
): GlassControl {
  return {
    host,
    get element() {
      return find();
    },
    get disabled() {
      return state.disabled;
    },
    set disabled(value: boolean) {
      if (state.disabled === value) return;
      state.disabled = value;
      render();
    },
    get label() {
      return state.label;
    },
    set label(value: string) {
      if (state.label === value) return;
      state.label = value;
      render();
    },
    setIcon(name: IconName, label: string) {
      state.icon = name;
      state.ariaLabel = label;
      state.title = label;
      render();
    },
    addEventListener(_type: "click", listener: (event: MouseEvent) => void) {
      listeners.push(listener);
    },
    focus() {
      find().focus();
    },
  };
}

function button(spec: ButtonSpec): GlassControl {
  const host = island("lg-button");
  const state: ButtonState = {
    label: spec.label ?? "",
    icon: spec.icon,
    ariaLabel: spec.ariaLabel,
    title: spec.title ?? spec.ariaLabel,
    disabled: false,
  };
  const listeners: ((event: MouseEvent) => void)[] = [];
  const alone = spec.label === undefined;
  const render = mount(host, () => (
    <GlassButton
      material={spec.material ?? "clear"}
      size={spec.size ?? "md"}
      type={spec.type ?? "button"}
      icon={state.icon ? icon(state.icon) : undefined}
      iconPosition="start"
      aria-label={state.ariaLabel}
      title={state.title}
      disabled={state.disabled}
      className={`${alone ? "lg-icon-alone" : ""} ${spec.className ?? ""}`}
      onClick={(event) => {
        for (const listener of listeners) listener(event.nativeEvent);
      }}
    >
      {alone ? undefined : state.label}
    </GlassButton>
  ));
  return control(
    state,
    host,
    () => host.querySelector("button") as HTMLButtonElement,
    render,
    listeners,
  );
}

function group<K extends string>(
  items: Record<K, GroupItemSpec>,
  ariaLabel: string,
): GlassGroup<K> {
  const host = island("lg-group");
  const keys = Object.keys(items) as K[];
  const states = new Map<K, ButtonState>();
  const listeners = new Map<K, ((event: MouseEvent) => void)[]>();
  for (const key of keys) {
    const item = items[key];
    states.set(key, {
      label: item.label,
      icon: item.icon,
      ariaLabel: item.label,
      title: item.label,
      disabled: false,
    });
    listeners.set(key, []);
  }
  const render = mount(host, () => (
    <GlassButtonGroup aria-label={ariaLabel} size="md" className="lg-surface">
      {keys.map((key) => {
        const state = states.get(key) as ButtonState;
        return (
          <GlassButtonGroupItem
            key={key}
            data-key={key}
            aria-label={state.ariaLabel}
            title={state.title}
            disabled={state.disabled}
            onClick={(event) => {
              for (const listener of listeners.get(key) ?? []) {
                listener(event.nativeEvent);
              }
            }}
          >
            {state.icon ? icon(state.icon) : null}
          </GlassButtonGroupItem>
        );
      })}
    </GlassButtonGroup>
  ));
  const controls = {} as Record<K, GlassControl>;
  for (const key of keys) {
    controls[key] = control(
      states.get(key) as ButtonState,
      host,
      () =>
        host.querySelector(`button[data-key="${key}"]`) as HTMLButtonElement,
      render,
      listeners.get(key) ?? [],
    );
  }
  return { host, items: controls };
}

// --- tabs, slider, input --------------------------------------------------------

function tabs<V extends string>(spec: TabsSpec<V>): GlassTabsHandle<V> {
  const host = island("lg-tabs");
  let value = spec.value;
  const render = mount(host, () => (
    <GlassTabs<V>
      aria-label={spec.ariaLabel}
      size="md"
      options={spec.options}
      value={value}
      onValueChange={(next) => {
        value = next;
        render();
        spec.onChange(next);
      }}
    />
  ));
  return {
    host,
    get value() {
      return value;
    },
    set value(next: V) {
      value = next;
      render();
    },
  };
}

function slider(spec: SliderSpec): GlassSlider {
  const host = island("lg-slider");
  let max = spec.max;
  let value = spec.value;
  const render = mount(host, () => (
    <RangeSlider
      label={spec.label}
      min={spec.min}
      max={max}
      step={1}
      value={value}
      size="sm"
      color={accent()}
      startIcon="none"
      endIcon="none"
      onChange={(next) => {
        const step = Math.round(next);
        if (step === value) return;
        value = step;
        spec.onChange(step);
      }}
    />
  ));
  themed.add(render);
  return {
    host,
    get max() {
      return max;
    },
    set max(next: number) {
      if (max === next) return;
      max = next;
      render();
    },
    get value() {
      return value;
    },
    set value(next: number) {
      if (value === next) return;
      value = next;
      render();
    },
  };
}

function input(spec: InputSpec): HTMLElement {
  const host = island("lg-input");
  mount(host, () => (
    <GlassInput
      name={spec.name}
      defaultValue={spec.value}
      spellCheck={false}
      autoComplete="off"
      clearLabel="清除"
      className="w-full"
    />
  ));
  return host;
}

// --- page HTML -----------------------------------------------------------------

/** The element's attributes as React props, without its class. */
function attributesOf(element: Element): Record<string, string> {
  const props: Record<string, string> = {};
  for (const { name, value } of Array.from(element.attributes)) {
    if (name === "class" || name === "style") continue;
    if (name === "tabindex") props.tabIndex = value;
    else props[name] = value;
  }
  return props;
}

function upgrade(
  element: HTMLAnchorElement | HTMLButtonElement,
  spec: Pick<ButtonSpec, "material" | "size" | "className">,
): HTMLElement {
  const host = island("lg-button");
  const props = attributesOf(element);
  const content = (
    <span
      className="contents"
      // The element's own markup: an icon and a label written by templates.ts.
      // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted page HTML
      dangerouslySetInnerHTML={{ __html: element.innerHTML }}
    />
  );
  const alone = element.textContent?.trim() === "";
  const className = `${alone ? "lg-icon-alone" : ""} ${spec.className ?? ""}`;
  element.replaceWith(host);
  mount(host, () =>
    element instanceof HTMLAnchorElement ? (
      <GlassButton
        asChild
        material={spec.material ?? "clear"}
        size={spec.size ?? "md"}
        className={className}
      >
        <a {...props}>{content}</a>
      </GlassButton>
    ) : (
      <GlassButton
        {...props}
        material={spec.material ?? "clear"}
        size={spec.size ?? "md"}
        className={className}
      >
        {content}
      </GlassButton>
    ),
  );
  return host;
}

/** The text a checkbox is named by: its own label, or the line around it. */
function nameOf(input: HTMLInputElement): string {
  const own = input.getAttribute("aria-label");
  if (own) return own;
  return input.closest("label, li")?.textContent?.trim() ?? "";
}

function checkbox(native: HTMLInputElement, size: "sm" | "md"): void {
  // Named before the glass goes in, so its own text cannot join the name.
  const name = nameOf(native);
  const host = island("lg-checkbox");
  native.after(host);
  native.classList.add("lg-native");
  const render = mount(host, () => (
    <Checkbox
      // The kit shows a sample label when none is given; the page's own
      // text is the label here.
      label=""
      size={size}
      checked={native.checked}
      disabled={native.disabled}
      color={accent()}
      onChange={(checked) => {
        if (native.checked === checked) return;
        native.checked = checked;
        native.dispatchEvent(new Event("change", { bubbles: true }));
      }}
    />
  ));
  // The native box changes too: a click on the label text around it.
  native.addEventListener("change", render);
  themed.add(render);
  host.querySelector('[role="checkbox"]')?.setAttribute("aria-label", name);
}

// --- links, switch, cards, disclosures ---------------------------------------

/** The markup inside a page element, kept as it was written. */
function markup(html: string): ReactNode {
  return (
    <span
      className="contents"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted page HTML
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function links(anchors: HTMLAnchorElement[], ariaLabel: string): HTMLElement {
  const host = island("lg-nav");
  const items = anchors.map((anchor) => ({
    props: attributesOf(anchor),
    html: anchor.innerHTML,
  }));
  anchors[0]?.before(host);
  for (const anchor of anchors) anchor.remove();
  mount(host, () => (
    <GlassButtonGroup aria-label={ariaLabel} size="md" material="clear">
      {items.map((item) => (
        <GlassButtonGroupItem key={item.props.href} asChild>
          <a {...item.props}>{markup(item.html)}</a>
        </GlassButtonGroupItem>
      ))}
    </GlassButtonGroup>
  ));
  return host;
}

function toggle(spec: ToggleSpec): GlassToggle {
  const host = island("lg-toggle");
  let checked = spec.checked;
  const render = mount(host, () => (
    <span className="lg-toggle-row">
      {icon("moon")}
      <Switch
        // The kit shows a sample label when none is given.
        label=""
        size="sm"
        checked={checked}
        color={accent()}
        onChange={(next) => {
          checked = next;
          spec.onChange(next);
        }}
      />
    </span>
  ));
  themed.add(render);
  const element = host.querySelector<HTMLElement>('[role="switch"]') ?? host;
  element.setAttribute("aria-label", spec.label);
  return {
    host,
    element,
    get checked() {
      return checked;
    },
    set checked(next: boolean) {
      if (checked === next) return;
      checked = next;
      render();
    },
  };
}

function card(link: HTMLAnchorElement): HTMLElement {
  const host = island("lg-card");
  const props = attributesOf(link);
  // The glass is the card now; the pointer light of plain cards is not.
  delete props["data-spot"];
  const className = link.className;
  const html = link.innerHTML;
  link.replaceWith(host);
  mount(host, () => (
    <GlassCard className="lg-card-glass">
      <a
        {...props}
        className={className}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: trusted page HTML
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </GlassCard>
  ));
  return host;
}

let folds = 0;

function disclosure(details: HTMLDetailsElement): void {
  const summary = details.querySelector(":scope > summary");
  const label = summary?.textContent?.trim() ?? "展開";
  folds += 1;
  if (!details.id) details.id = `fold-${folds}`;
  details.classList.add("lg-folded");
  const host = island("lg-disclosure");
  details.before(host);
  const render = mount(host, () => (
    <GlassButton
      size="sm"
      icon={icon("chevron")}
      iconPosition="start"
      aria-expanded={details.open}
      aria-controls={details.id}
      onClick={() => {
        details.open = !details.open;
      }}
    >
      {label}
    </GlassButton>
  ));
  // The browser opens details too: find in page, a link to an anchor inside.
  details.addEventListener("toggle", render);
}

function action(spec: ActionSpec): HTMLElement {
  const host = island("lg-action");
  mount(host, () => (
    <GlassActionButton
      size="sm"
      pendingLabel={spec.pendingLabel}
      successLabel={spec.successLabel}
      errorLabel={spec.errorLabel}
      resetAfter={1600}
      onAction={spec.onAction}
    >
      {spec.label}
    </GlassActionButton>
  ));
  return host;
}

// One pane for every question the page asks, made the first time it asks.
const asking = createAlertDialogController();
let question: ConfirmSpec = { title: "", description: "", confirm: "" };
let renderQuestion: (() => void) | undefined;

function confirm(spec: ConfirmSpec): Promise<boolean> {
  question = spec;
  if (!renderQuestion) {
    const host = island("lg-dialog");
    document.body.append(host);
    renderQuestion = mount(host, () => (
      <GlassDialog alert controller={asking}>
        <GlassDialogContent>
          <GlassDialogTitle>{question.title}</GlassDialogTitle>
          <GlassDialogDescription>
            {question.description}
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose>取消</GlassDialogClose>
            <GlassDialogClose variant="solid" value="confirm">
              {question.confirm}
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    ));
  } else {
    renderQuestion();
  }
  return asking.open().then(({ returnValue }) => returnValue === "confirm");
}

export const glass: GlassApi = {
  button,
  group,
  tabs,
  slider,
  input,
  upgrade,
  checkbox,
  links,
  toggle,
  card,
  disclosure,
  action,
  confirm,
};
