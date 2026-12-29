"use client";

import { useEffect, type RefObject } from "react";

/** Closes a window with the Escape key or a click outside of it. */
export function useModalDismiss(
  modalRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  isOpen = true
) {
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalRef, onClose, isOpen]);
}
