import { useCallback, useEffect, useRef, useState } from 'react';

// Shared by the choices pop-up and the cart drawer: a native <dialog> that animates out before it unmounts.
//  - requestClose() starts the exit animation; `onAnimationComplete` then calls onClosed().
//  - Esc and clicks on the backdrop also go through requestClose(), so closing is always animated.
export function useModalDialog(onClosed) {
  const dialogRef = useRef(null);
  const triggerRef = useRef(document.activeElement); // control to return focus to
  const safetyTimer = useRef(null);
  const [closing, setClosing] = useState(false);

  // Native <dialog>: focus trap, inert background and Esc handling come built in.
  useEffect(() => {
    const dialog = dialogRef.current;
    const trigger = triggerRef.current;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      clearTimeout(safetyTimer.current);
      trigger?.focus?.();
    };
  }, []);

  const requestClose = useCallback(() => {
    setClosing(true);
    // Safety net: if the animation engine is unavailable the dialog must still close.
    clearTimeout(safetyTimer.current);
    safetyTimer.current = setTimeout(onClosed, 700);
  }, [onClosed]);

  const dialogProps = {
    ref: dialogRef,
    'data-closing': closing || undefined,
    onCancel: (event) => {
      event.preventDefault(); // stop the instant native close; animate it instead
      requestClose();
    },
    onClose: onClosed,
    onClick: (event) => {
      if (event.target === event.currentTarget) requestClose(); // click on the backdrop
    },
  };

  const handleAnimationComplete = () => {
    if (closing) onClosed();
  };

  return { closing, requestClose, dialogProps, handleAnimationComplete };
}