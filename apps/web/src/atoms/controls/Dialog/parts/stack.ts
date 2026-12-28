/** A dialog's place in the stack: how far back it sits, and whether it is still fading out. */
export interface DialogStackEntry {
  isExiting: () => boolean;
  setDepth: (depth: number) => void;
}

/** Open dialogs, oldest first. The last one is the front: it alone takes Escape. */
const stack: DialogStackEntry[] = [];

export function syncDialogStack() {
  // A fading dialog stays in the stack until the fade ends, so it keeps the scroll lock and
  // still takes Escape. The dialog directly behind it eases forward during the fade.
  // Deeper dialogs stay on that same step. Sliding one from a further step onto this one
  // when a third dialog closes pops the shade.
  stack.forEach((entry, index) => {
    const releasing = stack
      .slice(index + 1)
      .filter((item) => item.isExiting()).length;
    const depth = Math.max(0, stack.length - 1 - index - releasing);

    entry.setDepth(Math.min(depth, 1));
  });

  const html = document.documentElement;

  if (stack.length === 0) {
    html.removeAttribute('data-dialog-open');
  } else if (!html.hasAttribute('data-dialog-open')) {
    html.setAttribute(
      'data-dialog-open',
      window.innerWidth > html.clientWidth ? 'gutter' : '',
    );
  }
}

export function enterDialogStack(entry: DialogStackEntry) {
  if (!stack.includes(entry)) {
    stack.push(entry);
  }

  syncDialogStack();
}

export function leaveDialogStack(entry: DialogStackEntry) {
  const index = stack.indexOf(entry);

  entry.setDepth(0);

  if (index !== -1) {
    stack.splice(index, 1);
    syncDialogStack();
  }
}

export function isFrontDialog(entry: DialogStackEntry) {
  return stack.at(-1) === entry;
}
