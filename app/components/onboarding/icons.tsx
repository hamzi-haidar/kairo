import type { IntentionId, TimeId } from "./data";

type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function IntentionIcon({ id, className }: IconProps & { id: IntentionId }) {
  switch (id) {
    case "deep-work":
      // concentric focus target
      return (
        <svg {...base} className={className}>
          <circle cx="12" cy="12" r="8.5" />
          <circle cx="12" cy="12" r="4.5" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </svg>
      );
    case "learning":
      // open book
      return (
        <svg {...base} className={className}>
          <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5" />
          <path d="M12 6.5C14 5 17 4.5 20.5 5v13c-3.5-.5-6.5 0-8.5 1.5" />
          <path d="M12 6.5v13" />
        </svg>
      );
    case "writing":
      // nib
      return (
        <svg {...base} className={className}>
          <path d="M4 20l3.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20z" />
          <path d="M13.5 7.5l3 3" />
          <path d="M14 20h6" />
        </svg>
      );
    case "health":
      // heartbeat
      return (
        <svg {...base} className={className}>
          <path d="M12 20s-7.5-4.5-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z" />
          <path d="M7 12h2.5l1.2-2 2 4 1.3-2H17" />
        </svg>
      );
    case "side-project":
      // little rocket
      return (
        <svg {...base} className={className}>
          <path d="M14.5 4.5c3-1 5-.5 5-.5s.5 2-.5 5l-6 6-4-4 5.5-6.5z" />
          <path d="M9 11l-3.5.5L4 14l4 .5" />
          <path d="M13 15l-.5 3.5L10 20l-.5-4" />
          <circle cx="15.5" cy="8.5" r="1.2" />
        </svg>
      );
    case "rest":
      // crescent moon with a star
      return (
        <svg {...base} className={className}>
          <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
          <path d="M17 4v3M15.5 5.5h3" />
        </svg>
      );
  }
}

export function TimeIcon({ id, className }: IconProps & { id: TimeId }) {
  if (id === "night") {
    return (
      <svg {...base} className={className}>
        <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" />
      </svg>
    );
  }
  if (id === "morning") {
    return (
      <svg {...base} className={className}>
        <path d="M7 17a5 5 0 0 1 10 0" />
        <path d="M3 17h18M12 7v3M5.6 10.6l1.6 1.6M18.4 10.6l-1.6 1.6" />
      </svg>
    );
  }
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </svg>
  );
}

export function ArrowIcon({ className, flip }: IconProps & { flip?: boolean }) {
  return (
    <svg
      {...base}
      strokeWidth={1.8}
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"
        fill="currentColor"
      />
    </svg>
  );
}
