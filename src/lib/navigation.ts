import { router, type Href } from 'expo-router';

/**
 * How long after one push a second is ignored. Long enough to swallow a double
 * tap, short enough that a deliberate second tap after the screen opens works.
 */
const PUSH_GUARD_MS = 500;

let lastPushAt = 0;

/**
 * `router.push`, but a second call while the first transition is still starting
 * is dropped.
 *
 * A double tap on a row or the FAB used to push the same screen twice. With the
 * iOS form sheets that is worse than a duplicate: UIKit refuses to present a
 * sheet while another presentation is in flight, and the stack ends up out of
 * step with what is on screen — the navigation "freeze".
 */
export function pushOnce(href: Href) {
  const now = Date.now();
  if (now - lastPushAt < PUSH_GUARD_MS) return;
  lastPushAt = now;
  router.push(href);
}
