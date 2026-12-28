/** The dialog itself, or its backdrop. A press on the card is not outside. */
export function isDialogOutside(
  dialog: HTMLDialogElement | null,
  target: EventTarget | null,
) {
  if (!dialog || !(target instanceof Element)) {
    return false;
  }

  return (
    target === dialog ||
    target.closest('[data-dialog-backdrop]')?.parentElement === dialog
  );
}
