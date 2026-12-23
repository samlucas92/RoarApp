import { create } from 'zustand';
import type { SearchCriteria } from '../types/api';
import { offsetDay, today } from '../utils/date';

interface SearchState {
	search: SearchCriteria;
	setSearch: (search: SearchCriteria) => void;
}

export const useSearchStore = create<SearchState>(set => ({
	search: { area: '', day: offsetDay(today(), 1), time: '19:00', guests: '2' },
	setSearch: search => set({ search })
}));
