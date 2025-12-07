import { html, TemplateResult } from "lit";

export type ButtonVariant =
  | "normal"
  | "red"
  | "green"
  | "indigo"
  | "yellow"
  | "sky";
export interface ActionButtonProps {
  onClick: (e: MouseEvent) => void;
  type?: ButtonVariant;
  icon: string;
  iconAlt: string;
  title: string;
  label: string;
  disabled?: boolean;
}

const ICON_SIZE =
  "h-5 w-5 shrink-0 transition-transform group-hover:scale-110";
const TEXT_SIZE =
  "text-base sm:text-[14px] leading-5 font-semibold tracking-tight";

const getButtonStyles = () => {
  const btnBase =
    "frontx-action-btn group w-full min-w-[50px] select-none flex flex-col items-center justify-center " +
    "gap-1 rounded-lg py-1.5 " +
    "transition-all duration-200 " +
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/30 " +
    "active:scale-95";

  return {
    normal: `${btnBase} text-white/90`,
    red: `${btnBase} red text-red-400`,
    green: `${btnBase} green text-emerald-400`,
    yellow: `${btnBase} yellow text-[#f59e0b]`,
    indigo: `${btnBase} indigo text-indigo-400`,
    sky: `${btnBase} sky text-[#00e6ff]`,
  };
};

export const actionButton = (props: ActionButtonProps): TemplateResult => {
  const {
    onClick,
    type = "normal",
    icon,
    iconAlt,
    title,
    label,
    disabled = false,
  } = props;
  const buttonStyles = getButtonStyles();
  const buttonClass = buttonStyles[type];

  return html`
    <button
      @click=${onClick}
      class="${buttonClass}"
      title="${title}"
      type="button"
      aria-label="${title}"
      ?disabled=${disabled}
    >
      <img src=${icon} alt=${iconAlt} aria-hidden="true" class="${ICON_SIZE}" />
      <span class="${TEXT_SIZE}">${label}</span>
    </button>
  `;
};
