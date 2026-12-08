import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type SyntheticEvent,
} from 'react';

import type {
  DialogCloseReason,
  DialogState,
} from '@atoms/controls/Dialog/types';
import type { DialogContextValue } from './context';
import {
  enterDialogStack,
  isFrontDialog,
  leaveDialogStack,
  syncDialogStack,
  type DialogStackEntry,
} from './stack';

export interface UseDialogOptions {
  open: boolean;
  closeOnOutsideClick: boolean;
  closeOnEscape: boolean;
  restoreFocus: boolean;
  onOpenChange?: (open: boolean, reason: DialogCloseReason) => void;
}

/** What the dialog tracks between renders. None of it is drawn, so none of it is state. */
interface Session {
  /** The element that had focus when the dialog opened. */
  opener: HTMLElement | null;
  pressedOutside: boolean;
  /** This hook called `showModal()` and has not closed it since. A dialog moved in the DOM stays `open` but stops being modal. */
  modal: boolean;
  /** Bumped on every show and hide, so a stale exit transition does not close a reopened dialog. */
  exitToken: number;
  /** True while the dialog fades out and still holds its place in the stack. */
  exiting: boolean;
  visual: DialogState;
}

const partSelector =
  ':scope > [data-dialog-backdrop], :scope > [data-dialog-content]';

/**
 * Shows and hides one native `<dialog>` to match `open`.
 *
 * `open` is the state and the parent owns it. A dismiss (Escape, a backdrop press, a close
 * button, or a platform close) calls `onOpenChange` and leaves the dialog as it is until
 * `open` changes. The visual `state` runs one step behind `open` on the way in, and stays
 * `closed` through the fade on the way out, so the parts transition.
 */
export function useDialog(options: UseDialogOptions) {
  const { open } = options;
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<DialogState>('closed');
  const [depth, setDepth] = useState(0);
  const [syncTick, setSyncTick] = useState(0);
  const [titleId, setTitleId] = useState<string>();
  const [descriptionId, setDescriptionId] = useState<string>();
  const latest = useRef(options);
  const session = useRef<Session>({
    opener: null,
    pressedOutside: false,
    modal: false,
    exitToken: 0,
    exiting: false,
    visual: 'closed',
  });
  const entry = useMemo<DialogStackEntry>(
    () => ({ isExiting: () => session.current.exiting, setDepth }),
    [],
  );

  // First, so every effect below reads this render's options.
  useLayoutEffect(() => {
    latest.current = options;
  });

  const requestClose = useCallback((reason: DialogCloseReason) => {
    if (latest.current.open) {
      latest.current.onOpenChange?.(false, reason);
    }
  }, []);

  const setVisual = (next: DialogState) => {
    session.current.visual = next;
    setState(next);
  };

  const closeNative = (dialog: HTMLDialogElement) => {
    dialog.close();
    session.current.modal = false;
  };

  const dropFromStack = () => {
    session.current.exiting = false;
    leaveDialogStack(entry);
  };

  const applyFocus = (opener: HTMLElement | null) => {
    if (!opener) {
      return;
    }

    if (!latest.current.restoreFocus) {
      if (document.activeElement === opener) {
        opener.blur();
      }
    } else if (opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
  };

  /**
   * showModal() focuses the first control. When that is the close button, Enter would dismiss the
   * dialog at once, so focus moves to the dialog. A control that was already focused inside, such as
   * a React autoFocus field, keeps it. Any other control showModal() chose keeps it too.
   */
  const placeFocus = (
    dialog: HTMLDialogElement,
    prior: HTMLElement | null,
  ) => {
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
  };

  const show = (dialog: HTMLDialogElement) => {
    const s = session.current;
    const wasExiting = s.exiting;

    s.exitToken += 1;
    s.exiting = false;

    if (!s.modal || !dialog.open) {
      if (dialog.open) {
        closeNative(dialog);
      }

      const prior =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      if (!prior || !dialog.contains(prior) || prior === dialog) {
        s.opener = prior;
      }

      dialog.showModal();
      s.modal = true;
      placeFocus(dialog, prior);
    }

    enterDialogStack(entry);

    if (wasExiting) {
      syncDialogStack();
    }

    // Commit the closed styles first, so the parts transition into the open state.
    dialog.getBoundingClientRect();
    setVisual('open');
  };

  const hide = (dialog: HTMLDialogElement) => {
    const s = session.current;

    // The platform already ran close(). Release the stack and apply the focus policy.
    if (!dialog.open) {
      const opener = s.opener;

      s.opener = null;
      setVisual('closed');
      dropFromStack();
      applyFocus(opener);

      return;
    }

    if (s.visual === 'closed') {
      return;
    }

    // Stay in the stack until the fade ends. Dropping out now would unlock the page and let
    // Escape close the dialog behind this one while this one is still on top. The layers
    // behind ease forward now, during the fade, so the shade does not shift when it ends.
    // The exit effect below waits for the fade once the parts render as closed.
    s.exiting = true;
    setVisual('closed');
    syncDialogStack();
  };

  // Releases the stack when the dialog unmounts. Removing an open modal dialog without
  // `close()` can leave the document blocked. The element is read now: refs clear first.
  useLayoutEffect(() => {
    const dialog = ref.current;

    return () => {
      session.current.exitToken += 1;
      session.current.opener = null;

      if (dialog?.open) {
        closeNative(dialog);
      }

      dropFromStack();
    };
  }, []);

  useLayoutEffect(() => {
    const dialog = ref.current;

    if (!dialog) {
      return;
    }

    if (open) {
      show(dialog);
    } else {
      hide(dialog);
    }
  }, [open, syncTick]);

  // The exit transitions are created on style recalc. Reading layout first makes `getAnimations()`
  // see them; otherwise the dialog closes in this turn and the fade never paints.
  useLayoutEffect(() => {
    const dialog = ref.current;
    const s = session.current;

    if (state !== 'closed' || !s.exiting || !dialog?.open) {
      return;
    }

    const token = ++s.exitToken;

    dialog.getBoundingClientRect();

    const animations = Array.from(
      dialog.querySelectorAll<HTMLElement>(partSelector),
    ).flatMap((part) =>
      (part.getAnimations?.() ?? []).filter(
        (animation) => animation.playState !== 'finished',
      ),
    );

    const finish = () => {
      const opener = s.opener;

      s.opener = null;
      dropFromStack();
      // close() restores focus itself before it returns. applyFocus runs after that, so
      // restoreFocus false can blur what the platform just focused.
      closeNative(dialog);
      applyFocus(opener);
    };

    if (animations.length === 0) {
      finish();

      return;
    }

    void Promise.allSettled(
      animations.map((animation) => animation.finished),
    ).then(() => {
      if (token === s.exitToken) {
        finish();
      }
    });
  }, [state]);

  // Window, so a popover or menu inside the dialog handles Escape on the document first.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.isComposing ||
        !isFront()
      ) {
        return;
      }

      event.preventDefault();

      if (latest.current.closeOnEscape) {
        requestClose('escape');
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  /** The host state drops at the start of the exit. The native dialog stays up until the fade ends, and it is still the front. */
  const isFront = () =>
    isFrontDialog(entry) &&
    (latest.current.open || ref.current?.open === true);

  const isOutside = (target: EventTarget | null) => {
    const dialog = ref.current;

    if (!dialog || !(target instanceof Element)) {
      return false;
    }

    return (
      target === dialog ||
      target.closest('[data-dialog-backdrop]')?.parentElement === dialog
    );
  };

  const onPointerDown = (event: PointerEvent<HTMLDialogElement>) => {
    session.current.pressedOutside = isOutside(event.target);
  };

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    // A press that started on the card and ended on the backdrop is a drag, not a dismiss.
    const outside = session.current.pressedOutside && isOutside(event.target);

    session.current.pressedOutside = false;

    if (outside && latest.current.closeOnOutsideClick) {
      requestClose('outside');
    }
  };

  /** A close request that skipped the keydown, such as the Android back gesture. */
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) {
      return;
    }

    event.preventDefault();

    if (isFront() && latest.current.closeOnEscape) {
      requestClose('escape');
    }
  };

  /** The platform closed the dialog on its own, such as a form with `method="dialog"`. */
  const onClose = (event: SyntheticEvent<HTMLDialogElement>) => {
    const dialog = event.currentTarget;

    if (event.target !== dialog || dialog.open || !latest.current.open) {
      return;
    }

    session.current.modal = false;
    requestClose('native');
    // If the parent keeps `open` true, the dialog has to come back.
    setSyncTick((tick) => tick + 1);
  };

  const context = useMemo<DialogContextValue>(
    () => ({ state, requestClose, setTitleId, setDescriptionId }),
    [state, requestClose],
  );

  return {
    ref,
    state,
    depth,
    titleId,
    descriptionId,
    context,
    onPointerDown,
    onClick,
    onCancel,
    onClose,
  };
}
