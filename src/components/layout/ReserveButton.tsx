import { useNavigate } from "@tanstack/react-router";

import { goToBooking } from "@/components/story/scroll";

/** Jumps to the booking form of the page, or opens the contact page when there is none. */
export function ReserveButton({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  const navigate = useNavigate();
  return (
    <a
      href="/contactez-lamyacars/#reserver"
      className={`btn btn-primary ${className}`}
      onClick={(event) => {
        event.preventDefault();
        onClick?.();
        // The menu closes first: a locked page cannot scroll.
        requestAnimationFrame(() => {
          if (!goToBooking()) void navigate({ to: "/contactez-lamyacars/", hash: "reserver" });
        });
      }}
    >
      Réserver
    </a>
  );
}
