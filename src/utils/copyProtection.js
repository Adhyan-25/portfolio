const blockCopyEvent = (event) => {
  event.preventDefault();
  event.stopPropagation();
};

const blockCopyShortcut = (event) => {
  if ((event.ctrlKey || event.metaKey) && ['c', 'x'].includes(event.key.toLowerCase())) {
    blockCopyEvent(event);
  }
};

export function blockCopying() {
  document.addEventListener('copy', blockCopyEvent, true);
  document.addEventListener('cut', blockCopyEvent, true);
  document.addEventListener('keydown', blockCopyShortcut, true);
}
