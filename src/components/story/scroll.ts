/** Jumps to the booking form of the current page. Returns false when the page has none. */
export function goToBooking(): boolean {
  const form = document.getElementById("reserver");
  if (!form) return false;
  const card = form.closest<HTMLElement>(".story-booking-card");
  const track = form.closest<HTMLElement>(".story")?.querySelector<HTMLElement>(".story-track");
  const pinned =
    card && track && getComputedStyle(card.parentElement as Element).position === "sticky";
  if (pinned) {
    // The panel belongs to the last screen of the scene.
    card.dataset["open"] = "true";
    const bottom = track.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: bottom - window.innerHeight, behavior: "instant" });
  } else {
    form.scrollIntoView({ behavior: "instant", block: "start" });
  }
  document.getElementById("reserver-titre")?.focus({ preventScroll: true });
  return true;
}
