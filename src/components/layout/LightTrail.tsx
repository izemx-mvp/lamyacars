import { useId } from "react";

/** The two light streaks of the logo, as a thin line across a dark section. */
export function LightTrail({ className = "" }: { className?: string }) {
  const id = useId();
  return (
    <svg
      className={`light-trail ${className}`}
      viewBox="0 0 1440 160"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor="#0095D9" stopOpacity="0" />
          <stop offset="0.55" stopColor="#0095D9" />
          <stop offset="0.9" stopColor="#C9EEFF" />
          <stop offset="1" stopColor="#C9EEFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 150C380 150 900 128 1440 12" stroke={`url(#${id})`} />
      <path d="M340 156C720 156 1060 142 1440 74" stroke={`url(#${id})`} opacity="0.45" />
    </svg>
  );
}
