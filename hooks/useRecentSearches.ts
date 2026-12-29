"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEYS = {
    player: "recentPlayerSearches",
    clan: "recentClanSearches",
    logsPlayer: "recentLogsPlayerSearches",
    logsClan: "recentLogsClanSearches",
    nextSkill: "playerSavedSearches",
} as const;

const isStringArray = (value: unknown): value is string[] =>
    Array.isArray(value) && value.every((item) => typeof item === "string");

interface UseRecentSearchesResult {
    searches: string[];
    add: (name: string) => void;
    clear: () => void;
}

export function useRecentSearches(
    type: keyof typeof STORAGE_KEYS,
    limit = 5
): UseRecentSearchesResult {
    const key = STORAGE_KEYS[type];
    const [searches, setSearches] = useState<string[]>([]);

    useEffect(() => {
        const saved = localStorage.getItem(key);
        if (saved) {
            try {
                const parsed: unknown = JSON.parse(saved);
                if (!isStringArray(parsed)) throw new Error("Unexpected format");
                // Saved data can only be read in the browser, after the first render
                // eslint-disable-next-line react-hooks/set-state-in-effect
                setSearches(parsed);
            } catch {
                localStorage.removeItem(key);
            }
        }
    }, [key]);

    useEffect(() => {
        if (searches.length > 0) {
            localStorage.setItem(key, JSON.stringify(searches));
        }
    }, [searches, key]);

    const add = useCallback(
        (name: string) => {
            setSearches((prev) => {
                const updated = prev.includes(name) ? prev : [name, ...prev];
                return updated.slice(0, limit);
            });
        },
        [limit]
    );

    const clear = useCallback(() => {
        setSearches([]);
        localStorage.removeItem(key);
    }, [key]);

    return { searches, add, clear };
}
