/** Returns focus to the opener, or blurs it when the dialog should not restore focus. */
export function applyDialogFocus(
  opener: HTMLElement | null,
  restoreFocus: boolean,
) {
  if (!opener) {
    return;
  }

  if (!restoreFocus) {
    if (document.activeElement === opener) {
      opener.blur();
    }
  } else if (opener.isConnected) {
    opener.focus({ preventScroll: true });
  }
}

/**
 * showModal() focuses the first control. When that is the close button, Enter would dismiss the
 * dialog at once, so focus moves to the dialog. A control that was already focused inside, such as
 * a React autoFocus field, keeps it. Any other control showModal() chose keeps it too.
 */
export function placeDialogFocus(
  dialog: HTMLDialogElement,
  prior: HTMLElement | null,
) {
  if (prior && dialog.contains(prior) && prior !== dialog) {
    prior.focus({ preventScroll: true });

    return;
  }

  const focused = document.activeElement;
  const onCloseButton =
    focused instanceof Element &&
    Boolean(focused.closest('[data-dialog-close]'));
  const inside = focused instanceof Node && dialog.contains(focused);

  if (onCloseButton || !inside) {
    dialog.focus({ preventScroll: true });
  }
}
