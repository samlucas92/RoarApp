import { api } from './client';

export interface CreateBookingBody {
	venueId: string;
	day: string;
	time: string;
	guests: number;
	name: string;
	email: string;
	continueWithClash: boolean;
}

export const createBooking = (body: CreateBookingBody) => api<void, CreateBookingBody>('/bookings', { method: 'POST', body });
