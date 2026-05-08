// typewriter.ts — requestAnimationFrame typewriter primitive.
//
// Two surfaces use it: the right Amazon payload card body and the audit
// row. Both expose a string and a per-character cadence; the composable
// drives a `progress` ref forward on every animation frame and resolves
// the returned promise when the full string has been "typed."
//
// No jitter — DESIGN.md §5.3 explicitly says "characters land on a fixed
// cadence; jitter looks 'cute,' precision looks 'instrument.'" Cadence
// is enforced by elapsed-time math rather than per-frame increments so
// the curve stays linear regardless of frame rate.

export interface TypewriterControl {
  /** Stop typing immediately (caller can clean up). */
  stop: () => void
}

/**
 * Drive a callback with monotonically-increasing character counts at the
 * given cadence. `total` is the final count to reach. Returns a promise
 * that resolves once the typing is complete (not stopped).
 *
 * @param total          Final character count (inclusive).
 * @param charsPerSecond Cadence; 38 for the JSON body, 42 for the audit row.
 * @param onTick         Called on each frame with the current count.
 */
export function runTypewriter(
  total: number,
  charsPerSecond: number,
  onTick: (count: number) => void
): { control: TypewriterControl; done: Promise<void> } {
  let raf = 0
  let stopped = false
  let resolve!: () => void
  const done = new Promise<void>((r) => {
    resolve = r
  })

  const start = performance.now()
  const msPerChar = 1000 / charsPerSecond

  function frame(now: number): void {
    if (stopped) return
    const elapsed = now - start
    const count = Math.min(total, Math.floor(elapsed / msPerChar))
    onTick(count)
    if (count >= total) {
      resolve()
      return
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)

  return {
    control: {
      stop(): void {
        stopped = true
        if (raf) cancelAnimationFrame(raf)
        resolve()
      },
    },
    done,
  }
}
