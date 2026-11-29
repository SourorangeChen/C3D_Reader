import { tip } from "./Tooltip";

// Shared workbench icon button and the C3D Reader mark.
export function Mark() {
  return (
    <svg
      width="27"
      height="27"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M7 21L11 12L20 6M11 12L21 17"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="7" cy="21" r="2.3" fill="#4a8ad6" />
      <circle cx="11" cy="12" r="2.3" fill="currentColor" />
      <circle cx="20" cy="6" r="2.3" fill="currentColor" />
      <circle cx="21" cy="17" r="2.3" fill="currentColor" />
    </svg>
  );
}
export function IconButton({
  label,
  children,
  onClick,
  active,
  disabled = false,
  note,
  keys,
  side,
  className = "",
}: {
  /** Accessible name, also the first line of the tooltip. */
  label: string;
  /** Second tooltip line: what the button does. */
  note?: string;
  /** Keyboard shortcut shown in the tooltip. */
  keys?: string;
  side?: "right";
  className?: string;
  children: React.ReactNode;
  onClick: () => void;
  /** Set for toggles only; plain actions leave it undefined. */
  active?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className={`icon-button ${active ? "active" : ""} ${className}`}
      {...tip(label, { note, keys, side })}
      aria-label={label}
      aria-pressed={active}
      onClick={(e) => {
        e.currentTarget.focus();
        onClick();
      }}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
