import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SearchState {
    playerSearchQuery: string;
    clanSearchQuery: string;
    setPlayerSearchQuery: (query: string) => void;
    setClanSearchQuery: (query: string) => void;
}

export const useSearchStore = create<SearchState>()(
    persist(
        (set) => ({
            playerSearchQuery: '',
            clanSearchQuery: '',
            setPlayerSearchQuery: (query: string) =>
                set({ playerSearchQuery: query }),
            setClanSearchQuery: (query: string) =>
                set({ clanSearchQuery: query }),
        }),
        {
            name: 'search-store',
            partialize: (state) => ({
                playerSearchQuery: state.playerSearchQuery,
                clanSearchQuery: state.clanSearchQuery,
            }),
        }
    )
);
