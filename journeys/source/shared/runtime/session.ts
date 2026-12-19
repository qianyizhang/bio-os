export type Mode = 'watch' | 'inspect' | 'experiment'

// Store the original view plus the most recent detours. Each film captures its
// own selection handles, never a copy of the renderer or live scene graph.
export function session<View>(capture: () => View, restore: (view: View) => void) {
  const stack: { mode: Mode; view: View }[] = []
  let mode: Mode = 'watch'
  function cancel() {
    stack.length = 0
    mode = 'watch'
  }
  function back(root = false) {
    const saved = root ? stack[0] : stack.at(-1)
    if (!saved) return
    if (root) cancel()
    else stack.pop()
    mode = saved.mode
    restore(saved.view)
    return saved.view
  }
  return {
    get mode() {
      return mode
    },
    get depth() {
      return stack.length
    },
    enter(next: Exclude<Mode, 'watch'>) {
      const view = capture()
      if (stack.length === 8) stack.splice(1, 1)
      stack.push({ mode, view })
      mode = next
    },
    cancel,
    back: () => back(),
    resume: () => back(true),
  }
}
