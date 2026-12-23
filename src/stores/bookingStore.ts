import { create } from 'zustand';
import type { CheckoutSelection } from '../types/api';

interface BookingState {
	checkout: CheckoutSelection | null;
	startCheckout: (selection: CheckoutSelection) => void;
	closeCheckout: () => void;
}

export const useBookingStore = create<BookingState>(set => ({
	checkout: null,
	startCheckout: checkout => set({ checkout }),
	closeCheckout: () => set({ checkout: null })
}));
