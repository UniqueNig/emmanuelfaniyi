import "server-only";

const MAX_STALE_MS = 60 * 60 * 1000;

/**
 * Key parts for `unstable_cache` on public portfolio data.
 *
 * `revalidate` alone serves the expired entry once and refreshes it behind the
 * scenes, and entries outlive deployments. So the first visitor after a quiet
 * spell or a release could get data from days ago. Adding these to the key
 * makes old entries unreachable instead:
 *   - the build, so a release never reads data cached by an earlier one
 *   - the current hour, so nothing older than an hour is ever served
 *
 * Call it per request, never at module scope, or the hour gets frozen.
 */
export function cacheKey(name: string): string[] {
  const hour = Math.floor(Date.now() / MAX_STALE_MS);
  return [name, `build:${process.env.CACHE_BUILD_ID}`, `hour:${hour}`];
}
