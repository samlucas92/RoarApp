import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CheckoutSelection } from '../types/api';

interface BookingState {
	checkout: CheckoutSelection | null;
	startCheckout: (selection: CheckoutSelection) => void;
	closeCheckout: () => void;
}

export const useBookingStore = create<BookingState>()(persist(set => ({
	checkout: null,
	startCheckout: checkout => set({ checkout }),
	closeCheckout: () => set({ checkout: null })
}), {
	name: 'roar-pending-checkout',
	storage: createJSONStorage(() => sessionStorage)
}));
