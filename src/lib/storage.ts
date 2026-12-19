import { useState } from "react";

// Everything a person saves stays in this browser. Nothing is sent to a server.
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(`healthfit.${key}`);
      return saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      return initial;
    }
  });
  const save = (next: T) => {
    setValue(next);
    try {
      localStorage.setItem(`healthfit.${key}`, JSON.stringify(next));
    } catch {
      // storage full or blocked: the value still works until the page closes
    }
  };
  return [value, save] as const;
}
