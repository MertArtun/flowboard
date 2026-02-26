'use client';

import { useEffect, useCallback } from 'react';

interface ShortcutOptions {
  key: string;
  modifiers?: ('Meta' | 'Control' | 'Shift' | 'Alt')[];
  callback: () => void;
  enabled?: boolean;
}

/**
 * Registers a keyboard shortcut listener with Cmd/Ctrl support and auto-cleanup.
 */
export function useKeyboardShortcut({
  key,
  modifiers = [],
  callback,
  enabled = true,
}: ShortcutOptions): void {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) {
        return;
      }

      // Check if the key matches (case-insensitive)
      if (event.key.toLowerCase() !== key.toLowerCase()) {
        return;
      }

      // Check all required modifiers
      const metaOrCtrlRequired = modifiers.includes('Meta') || modifiers.includes('Control');
      const shiftRequired = modifiers.includes('Shift');
      const altRequired = modifiers.includes('Alt');

      // Meta/Ctrl: support both Cmd (Mac) and Ctrl (Windows/Linux)
      if (metaOrCtrlRequired && !event.metaKey && !event.ctrlKey) {
        return;
      }

      if (shiftRequired && !event.shiftKey) {
        return;
      }

      if (altRequired && !event.altKey) {
        return;
      }

      // Ensure no extra modifiers are pressed
      if (!metaOrCtrlRequired && (event.metaKey || event.ctrlKey)) {
        return;
      }

      if (!shiftRequired && event.shiftKey) {
        return;
      }

      if (!altRequired && event.altKey) {
        return;
      }

      event.preventDefault();
      callback();
    },
    [key, modifiers, callback, enabled]
  );

  useEffect(() => {
    if (!enabled) {
      return;
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, enabled]);
}
