/**
 * Tiny cross-component signals on the homepage, so islands stay decoupled:
 *  - the hero's "Watch walkthrough" button starts the video in DemoVideoSection
 *  - SuiteExplorer's "Book demo for this setup" pre-fills BookDemoForm
 * Events are dispatched synchronously inside the click handler, so the listener still runs within the
 * user's gesture (needed for video playback with sound).
 */
export const PLAY_WALKTHROUGH = "bitots:play-walkthrough";
export const PREFILL_DEMO = "bitots:prefill-demo";

/** DOM id of the video frame itself (not its section), so scrolling to it brings the whole player on screen. */
export const WALKTHROUGH_PLAYER_ID = "walkthrough-player";

const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

/**
 * Scroll to an element by id and record the hash without adding a history entry. Returns false if absent.
 * @param {"start"|"center"} [block]
 */
export function scrollToId(id, block = "start") {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: smooth(), block });
  window.history.replaceState(null, "", `#${id}`);
  return true;
}

/** Ask the page's BookDemoForm to pre-check modules (ids from leads.MODULE_OPTIONS) and a facility type. */
export function requestDemoFor({ modules, facilityType }) {
  window.dispatchEvent(new CustomEvent(PREFILL_DEMO, { detail: { modules, facilityType } }));
  return scrollToId("book-demo");
}
