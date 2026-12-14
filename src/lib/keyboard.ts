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
