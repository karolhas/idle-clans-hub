"use client";

import { useSyncExternalStore } from "react";

interface LocalStoreOptions<T> {
  key: string;
  /** Used on the server and when nothing usable is saved. */
  fallback: T;
  parse: (saved: string) => T;
  serialize?: (value: T) => string;
  /** Runs after each change, also one made in another tab. */
  onChange?: (value: T) => void;
}

/** A value kept in this browser and shared by all components and tabs. */
export function createLocalStore<T>({
  key,
  fallback,
  parse,
  serialize = String,
  onChange,
}: LocalStoreOptions<T>) {
  const listeners = new Set<() => void>();
  let lastSaved: string | null = null;
  let lastValue = fallback;

  const get = (): T => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(key);
    } catch {
      return lastValue; // storage is blocked, the value lives until a reload
    }
    if (saved === lastSaved) return lastValue;
    lastSaved = saved;
    try {
      lastValue = saved === null ? fallback : parse(saved);
    } catch {
      lastValue = fallback;
    }
    return lastValue;
  };

  const announce = () => {
    onChange?.(get());
    listeners.forEach((listener) => listener());
  };

  const set = (value: T) => {
    const saved = serialize(value);
    try {
      localStorage.setItem(key, saved);
      lastSaved = saved;
    } catch {
      // the choice still works on this page
    }
    lastValue = value;
    announce();
  };

  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) announce();
    });
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  };

  return {
    get,
    set,
    use: () => useSyncExternalStore(subscribe, get, () => fallback),
  };
}
