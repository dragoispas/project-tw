import { createContext } from 'react';

import type {
  DialogCloseReason,
  DialogState,
} from '@atoms/controls/Dialog/types';

/** What the parts need from the dialog that renders them. */
export interface DialogContextValue {
  state: DialogState;
  requestClose: (reason: DialogCloseReason) => void;
  setTitleId: (id: string | undefined) => void;
  setDescriptionId: (id: string | undefined) => void;
}

/** `null` outside a dialog, so a part still renders on its own. */
export const DialogContext = createContext<DialogContextValue | null>(null);
