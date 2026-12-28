const partSelector =
  ':scope > [data-dialog-backdrop], :scope > [data-dialog-content]';

/**
 * Exit transitions on the backdrop and content. Layout is read first so `getAnimations()` sees
 * transitions created on style recalc.
 */
export function dialogExitAnimations(dialog: HTMLDialogElement) {
  dialog.getBoundingClientRect();

  return Array.from(dialog.querySelectorAll<HTMLElement>(partSelector)).flatMap(
    (part) =>
      (part.getAnimations?.() ?? []).filter(
        (animation) => animation.playState !== 'finished',
      ),
  );
}
