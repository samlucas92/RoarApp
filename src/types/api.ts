export interface Venue {
	id: string;
	name: string;
	email?: string;
	area: string;
	cuisine: string;
	price: string;
	image: string;
	description: string;
	capacity?: number;
	demandOffset?: number;
}

export interface Review {
	name: string;
	rating: number;
	comment: string;
	sample?: boolean;
}

export interface AvailabilitySlot {
	time: string;
	remaining: number;
	offer?: string | null;
}

export interface ExploreVenue {
	venue: Venue;
	times: AvailabilitySlot[];
	rating: number;
	reviewCount: number;
	demand: string;
}

export interface Booking {
	id: string;
	venueId: string;
	venueName: string;
	day: string;
	time: string;
	name: string;
	guests: number;
	status: 'Confirmed' | 'Cancelled' | 'Seated';
	offer?: string | null;
	review?: Review | null;
	upcoming: boolean;
}

export interface AccountSettings {
	configured: boolean;
	emailEnabled: boolean;
	signedIn: boolean;
	calendarAllowed: boolean;
	sample?: boolean;
	name?: string | null;
	email?: string | null;
	emailVerified?: boolean;
	authenticationProvider?: 'email' | 'google' | null;
}

export interface DemandVenue {
	venueId: string;
	status: string;
}

export interface DemandDay {
	day: string;
	venues: DemandVenue[];
}

export interface PublishedOffer {
	day: string;
	time: string;
	title: string;
}

export interface RestaurantDashboard {
	reservations: Booking[];
	demand: DemandDay[];
	offers: PublishedOffer[];
	reviews: Review[];
}

export interface SearchCriteria {
	area: string;
	day: string;
	time: string;
	guests: string;
}

export interface CheckoutSelection {
	venue: Venue;
	slot: AvailabilitySlot;
	day: string;
	guests: number;
}
