import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useDiscovery } from '../../api/discovery';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { DateInput } from '../../components/ui/DateInput';
import { FormField } from '../../components/ui/FormField';
import { Notice } from '../../components/ui/Notice';
import { TimeSelect, times } from '../../components/ui/TimeSelect';
import { RestaurantCard } from '../../components/restaurant/RestaurantCard';
import { useBookingStore } from '../../stores/bookingStore';
import { useSearchStore } from '../../stores/searchStore';
import type { AvailabilitySlot, SearchCriteria, Venue } from '../../types/api';
import { prettyDay } from '../../utils/date';

export interface TimesDialogSelection {
	type: 'times';
	venue: Venue;
	available: AvailabilitySlot[];
	day: string;
	guests: number;
}

export interface ReviewsDialogSelection {
	type: 'reviews';
	venue: Venue;
}

interface DiscoveryPageProps {
	revision: number;
	retry: () => void;
	open: (dialog: TimesDialogSelection | ReviewsDialogSelection) => void;
}

export function DiscoveryPage({ revision, retry, open }: DiscoveryPageProps) {
	const { search, setSearch } = useSearchStore();
	const startCheckout = useBookingStore(state => state.startCheckout);
	const [draft, setDraft] = useState(search);
	const [filter, setFilter] = useState<'all' | 'available' | 'offers'>('all');
	const resource = useDiscovery(search.day, revision);
	const listRef = useRef<HTMLElement>(null);
	const change = (key: keyof SearchCriteria) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
		setDraft(current => ({ ...current, [key]: event.target.value }));
	const rows = resource.data?.filter(({ venue }) => !search.area || venue.area === search.area).map(row => {
		const available = row.times.filter(slot => slot.remaining >= Number(search.guests));
		const prioritised = [...available].sort((a, b) => Math.abs(times.indexOf(a.time) - times.indexOf(search.time)) - Math.abs(times.indexOf(b.time) - times.indexOf(search.time)));
		return { row, available, featured: prioritised.slice(0, 4).sort((a, b) => a.time.localeCompare(b.time)), offers: available.filter(slot => slot.offer) };
	}).filter(({ available, offers }) => filter === 'all' || (filter === 'available' ? available.length > 0 : offers.length > 0));

	function searchTables(event: FormEvent) {
		event.preventDefault();
		setSearch(draft);
		listRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
	}

	function book(venue: Venue, slot: AvailabilitySlot) {
		startCheckout({ venue, slot, day: search.day, guests: Number(search.guests) });
	}

	return <main id="main">
		<Container>
			<section className="hero">
				<div className="hero-content">
					<p className="eyebrow"><span aria-hidden="true">●</span> Dining in Swansea</p>
					<h1>Find your<br />next <em>table.</em></h1>
					<p>Book a table at a Swansea restaurant, from neighbourhood favourites to waterfront dining.</p>
				</div>
			</section>
			<form className="search-panel" onSubmit={searchTables}>
				<FormField label="Area"><select value={draft.area} onChange={change('area')}><option value="">All Swansea</option><option>Uplands</option><option>Marina</option><option>City Centre</option></select></FormField>
				<FormField label="Date"><DateInput value={draft.day} onChange={change('day')} /></FormField>
				<FormField label="Preferred time"><TimeSelect value={draft.time} onChange={change('time')} /></FormField>
				<FormField label="Party size"><select value={draft.guests} onChange={change('guests')}>{Array.from({ length: 8 }, (_, index) => <option key={index} value={index + 1}>{index + 1} {index === 0 ? 'guest' : 'guests'}</option>)}</select></FormField>
				<Button>Find a table <span aria-hidden="true">→</span></Button>
			</form>
			<section className="listing" ref={listRef} aria-labelledby="restaurant-list">
				<div className="section-heading">
					<div><h2 id="restaurant-list">Explore restaurants</h2><p>{prettyDay(search.day)} · {search.guests} {search.guests === '1' ? 'guest' : 'guests'}</p></div>
					<div className="filters" aria-label="Filter restaurants">
						{([['all', 'All restaurants'], ['available', 'Available tables'], ['offers', 'With offers']] as const).map(([id, label]) =>
							<Button variant="chip" key={id} aria-pressed={id === filter} onClick={() => setFilter(id)}>{label}</Button>)}
					</div>
				</div>
				<Notice state={resource} retry={retry} />
				{rows && (rows.length ? <div className="restaurant-grid">{rows.map(({ row, featured, available, offers }) =>
					<RestaurantCard
						key={row.venue.id}
						row={row}
						featured={featured}
						available={available}
						offers={offers}
						onBook={slot => book(row.venue, slot)}
						onReviews={() => open({ type: 'reviews', venue: row.venue })}
						onAllTimes={() => open({ type: 'times', venue: row.venue, available, day: search.day, guests: Number(search.guests) })}
					/>)}</div> : <div className="notice">No restaurants match this search. Try changing the filters, date or party size.</div>)}
			</section>
		</Container>
	</main>;
}
