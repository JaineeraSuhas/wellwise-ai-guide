// Family profiles, kept only in this browser.
import { useSyncExternalStore } from "react";

export interface Profile {
  id: string;
  name: string;
  birthYear?: number;
}

interface State {
  profiles: Profile[];
  currentId: string;
}

const KEY = "healthfit.profiles";
const ME: Profile = { id: "me", name: "Me" };
const DATA = ["items", "risk", "checkups"];
const listeners = new Set<() => void>();

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as State | null;
    if (saved?.profiles?.length) return saved;
  } catch {
    // unreadable: start again with one profile
  }
  return { profiles: [ME], currentId: ME.id };
}

let state = read();

function save(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // still applies until the page closes
  }
  listeners.forEach((notify) => notify());
}

/** Where one person's data is stored. "Me" keeps the names used before profiles existed. */
export const dataKey = (name: string, id: string) => (id === ME.id ? name : `${name}.${id}`);

export const isChild = (profile: Profile, year = new Date().getFullYear()) =>
  profile.birthYear !== undefined && year - profile.birthYear < 18;

export const selectProfile = (currentId: string) => save({ ...state, currentId });

export function addProfile(name: string, birthYear?: number) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  save({ profiles: [...state.profiles, { id, name, birthYear }], currentId: id });
}

export function removeProfile(id: string) {
  if (id === ME.id) return;
  DATA.forEach((name) => localStorage.removeItem(`healthfit.${dataKey(name, id)}`));
  save({ profiles: state.profiles.filter((p) => p.id !== id), currentId: ME.id });
}

export function useProfiles() {
  const snapshot = useSyncExternalStore(
    (notify) => {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    () => state,
  );
  const current = snapshot.profiles.find((p) => p.id === snapshot.currentId) ?? snapshot.profiles[0];
  return { profiles: snapshot.profiles, current };
}
