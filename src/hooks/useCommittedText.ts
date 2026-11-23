import { useRef } from 'react';
import { Keyboard, type TextInput, type TextInputEndEditingEvent } from 'react-native';

/** Longest we wait for the field to report its final text after blurring. */
const END_EDITING_TIMEOUT_MS = 300;

/**
 * The text a field really holds at the moment a save button is pressed.
 *
 * A press can be handled before the last keystroke's change event has reached
 * JS, so the controlled `value` — and even a ref written in `onChangeText` —
 * can be a character or more behind what is on screen; a repayment typed as
 * 2000 was saved as 200. Blurring the field makes it report `onEndEditing`
 * with the native text, which is authoritative, so `commit()` blurs, waits for
 * that report, and returns it.
 */
export function useCommittedText(value: string, onChange: (v: string) => void) {
  const inputRef = useRef<TextInput>(null);
  const latest = useRef(value);
  const pending = useRef<((text: string) => void) | null>(null);
  // Follow the owner when it changes the value itself (resetting the field when
  // the sheet opens), but never let a stale re-render roll back what was typed.
  const lastValue = useRef(value);
  if (value !== lastValue.current) {
    lastValue.current = value;
    latest.current = value;
  }

  function onChangeText(text: string) {
    latest.current = text;
    onChange(text);
  }

  function onEndEditing(e: TextInputEndEditingEvent) {
    const text = e.nativeEvent.text;
    if (text !== latest.current) onChangeText(text);
    pending.current?.(text);
  }

  async function commit(): Promise<string> {
    if (!inputRef.current?.isFocused()) {
      Keyboard.dismiss();
      return latest.current;
    }
    const text = await new Promise<string>((resolve) => {
      pending.current = resolve;
      setTimeout(() => resolve(latest.current), END_EDITING_TIMEOUT_MS);
      Keyboard.dismiss();
    });
    pending.current = null;
    return text;
  }

  /** For values set without typing, such as a preset chip. */
  function set(text: string) {
    onChangeText(text);
  }

  return { inputRef, inputProps: { ref: inputRef, onChangeText, onEndEditing }, commit, set };
}
