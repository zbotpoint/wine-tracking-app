// With the keyboard open, iOS scrolls the whole page instead of a list inside
// a full-screen layer. Native apps close the keyboard as soon as a list is
// dragged; doing the same leaves the list to scroll on its own.
export function dismissKeyboard() {
  const active = document.activeElement
  if (active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement) {
    active.blur()
  }
}
