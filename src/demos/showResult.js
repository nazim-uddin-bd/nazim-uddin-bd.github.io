// After adding something, wait for the new result, then bring it into view (on a phone it is above the form).
export function showResult(heading) {
  requestAnimationFrame(() => {
    const title = heading.current;
    if (!title) return;
    title.focus({ preventScroll: true });
    const { top } = title.getBoundingClientRect();
    if (top < 80 || top > window.innerHeight / 2) title.scrollIntoView();
  });
}
