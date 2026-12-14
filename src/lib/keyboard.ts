// With the keyboard open, iOS scrolls the whole page instead of a list inside
// a full-screen layer. Native apps close the keyboard when a list is touched;
// doing the same leaves the list to scroll on its own. Use it on touchstart:
// closing the keyboard mid-drag (touchmove) cancels that drag on iOS.
export function dismissKeyboard() {
  const active = document.activeElement
  if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
    active.blur()
  }
}

// iOS only opens the keyboard for a focus() made during a tap. A text field
// that appears after navigating (like the wine search on Log a wine) is
// focused too late, so call this in the tap itself: it focuses an invisible
// field to bring the keyboard up, and the real field takes focus over from
// it, keeping the keyboard open. The stand-in removes itself shortly after.
export function primeKeyboard() {
  const stand = document.createElement('input')
  stand.setAttribute('aria-hidden', 'true')
  stand.tabIndex = -1
  // 16px keeps iOS from zooming in on focus.
  stand.style.cssText =
    'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;border:0;padding:0;font-size:16px;pointer-events:none'
  document.body.appendChild(stand)
  stand.focus()
  setTimeout(() => stand.remove(), 1500)
}
