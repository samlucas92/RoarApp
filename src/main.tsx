import { StrictMode, useEffect, useRef, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { api, apiUrl } from './api/client';
import { useResource, type Resource } from './api/useResource';
import { AvailabilitySlots } from './components/booking/AvailabilitySlots';
import { Container } from './components/layout/Container';
import { ReviewList } from './components/restaurant/ReviewList';
import { Button } from './components/ui/Button';
import { DateInput } from './components/ui/DateInput';
import { Dialog } from './components/ui/Dialog';
import { FormField } from './components/ui/FormField';
import { Notice } from './components/ui/Notice';
import { DemandBadge } from './components/ui/StatusBadge';
import { TimeSelect } from './components/ui/TimeSelect';
import { CheckoutDialog } from './features/checkout/CheckoutDialog';
import { AccountPanel } from './features/account/AccountPanel';
import { AccountMenu } from './features/account/AccountMenu';
import { DiscoveryPage, type ReviewsDialogSelection, type TimesDialogSelection } from './features/discovery/DiscoveryPage';
import { ComponentGallery } from './features/gallery/ComponentGallery';
import { RestaurantPage } from './features/restaurant/RestaurantPage';
import { useBookingStore } from './stores/bookingStore';
import type { AccountSettings, Booking, PublishedOffer, RestaurantDashboard, Review } from './types/api';
import { offsetDay, prettyDay, today } from './utils/date';
import { query } from './utils/query';
import './style.css';

const venues = [['fig', 'Fig & Field'], ['tide', 'The Tide Room'], ['ember', 'Ember House']] as const;
type View = 'explore' | 'bookings' | 'restaurant' | 'venue' | 'profile' | 'settings' | 'gallery';
const baseNav: ReadonlyArray<readonly [View, string]> = [['explore', 'Discover'], ['bookings', 'My bookings'], ['restaurant', 'Restaurant dashboard']];
const nav: ReadonlyArray<readonly [View, string]> = import.meta.env.DEV ? [...baseNav, ['gallery', 'Components']] : baseNav;
const routes: View[] = [...nav.map(([key]) => key), 'profile', 'settings'];

interface BookingDialog {
	type: 'cancel' | 'seat' | 'review';
	booking: Booking;
	manager?: boolean;
}

interface OfferDialog {
	type: 'offer';
	venueId: string;
	day: string;
	offer?: PublishedOffer;
}

interface RemoveDialog {
	type: 'remove';
	venueId: string;
	offer: PublishedOffer;
}

type ActionDialog = BookingDialog | OfferDialog | RemoveDialog | TimesDialogSelection | ReviewsDialogSelection;

const venuePath = () => /^#venue\/([a-z0-9-]+)$/.exec(location.hash)?.[1];
const path = (): View => venuePath() ? 'venue' : routes.find(key => location.hash === '#' + key) ?? 'explore';
const bookingDetails = ({ venueId, day, time }: Booking) => ({ venueId, day, time });

function CalendarSettings({ account, retry }: { account: Resource<AccountSettings>; retry: () => void }) {
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);
	const [authResult] = useState(() => new URLSearchParams(location.search).get('account'));
	useEffect(() => {
		if (!authResult)
			return;
		const url = new URL(location.href);
		url.searchParams.delete('account');
		history.replaceState(history.state, '', url);
	}, [authResult]);

	async function change(endpoint: string) {
		setBusy(true);
		setError('');
		try {
			await api(endpoint, { method: 'POST' });
			retry();
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not update Calendar settings.');
		} finally {
			setBusy(false);
		}
	}

	const settings = account.data;
	return <section className="panel calendar-settings" aria-label="Booking clash preferences">
		<h2>Google Calendar</h2>
		<p>Optional. Roar checks whether you’re busy during the booking. It doesn’t read event titles or details.</p>
		{authResult && <p role="status">{authResult === 'calendar-denied' ? 'Google Calendar permission wasn’t granted.' : 'Google sign-in or Calendar connection was cancelled or couldn’t be completed.'}</p>}
		<Notice state={account} retry={retry} />
		{settings?.sample && <p className="muted">Simulated sign-in and consent. Try Fig &amp; Field at 19:00 to see the sample restaurant diary and Calendar checks.</p>}
		{settings && (!settings.configured ? <p className="muted">Google sign-in is unavailable on this installation.</p> :
			<div className="row-actions">
				{!settings.signedIn ? (settings.sample ?
					<Button variant="outline" disabled={busy} onClick={() => change('/account/demo/sign-in')}>Simulate Google sign-in</Button> :
					<a className="outline" href={apiUrl('/account/google/sign-in')}>Sign in with Google</a>) : <>
					{settings.calendarAllowed ?
						<Button variant="outline" disabled={busy} onClick={() => change('/account/calendar/disconnect')}>Disconnect Calendar</Button> :
						settings.sample ? <Button variant="outline" disabled={busy} onClick={() => change('/account/demo/calendar')}>Allow sample Calendar check</Button> :
						<a className="outline" href={apiUrl('/account/google/calendar')}>Allow Google Calendar check</a>}
				</>}
			</div>)}
		{error && <p role="alert" className="error">{error}</p>}
	</section>;
}

function MyBookings({ revision, retry, open }: { revision: number; retry: () => void; open: (dialog: ActionDialog) => void }) {
	const resource = useResource<Booking[]>('/bookings', revision);
	return <Container as="main" className="inside">
		<div id="main" className="page-heading"><h1>My bookings</h1><p>View reservations linked to your account.</p></div>
		<Notice state={resource} retry={retry} />
		{resource.data && (resource.data.length ? <div className="booking-list">{resource.data.map(booking =>
			<article className="panel booking-card" key={booking.id}>
				<div><span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span><h2>{booking.venueName}</h2><p>{prettyDay(booking.day)} · {booking.time} · {booking.guests} {booking.guests === 1 ? 'guest' : 'guests'}</p>{booking.offer && <p className="offer-text">{booking.offer}</p>}</div>
				{booking.status === 'Confirmed' && booking.upcoming && <Button variant="outline" onClick={() => open({ type: 'cancel', booking })}>Cancel booking</Button>}
				{booking.status === 'Seated' && <Button variant="outline" onClick={() => open({ type: 'review', booking })}>{booking.review ? 'Edit review' : 'Write review'}</Button>}
			</article>)}</div> : <div className="notice"><p>Your reservations will appear here.</p><a className="primary" href="#explore">Explore restaurants</a></div>)}
	</Container>;
}

function ProfilePage({ account, revision, retry }: { account: Resource<AccountSettings>; revision: number; retry: () => void }) {
	return <Container as="main" className="inside">
		<div id="main" className="page-heading"><h1>Profile</h1><p>Your verified details prefill checkout and can be adjusted for each reservation.</p></div>
		<AccountPanel revision={revision} retry={retry} resource={account} />
	</Container>;
}

function SettingsPage({ account, retry }: { account: Resource<AccountSettings>; retry: () => void }) {
	return <Container as="main" className="inside">
		<div id="main" className="page-heading"><h1>Settings</h1><p>Manage optional services connected to your Roar account.</p></div>
		<CalendarSettings account={account} retry={retry} />
	</Container>;
}

function Dashboard({ revision, retry, open }: { revision: number; retry: () => void; open: (dialog: ActionDialog) => void }) {
	const [venueId, setVenueId] = useState('fig');
	const [day, setDay] = useState(offsetDay(today(), 1));
	const resource = useResource<RestaurantDashboard>(day ? `/restaurant?${query({ venueId, day })}` : null, revision);
	const data = resource.data;
	const active = data?.reservations.filter(booking => booking.status !== 'Cancelled') ?? [];
	const showOffer = (offer?: PublishedOffer) => open({ type: 'offer', venueId, day: day < today() ? today() : day, offer });

	return <Container as="main" className="inside">
		<div id="main" className="page-heading dashboard-heading">
			<div><h1>Restaurant dashboard</h1><p>Manage reservations, publish offers and see when nearby restaurants are busiest.</p></div>
			<Button disabled={!day} onClick={() => showOffer()}>Create offer <span aria-hidden="true">+</span></Button>
		</div>
		<div className="panel service-controls">
			<FormField label="Demo restaurant"><select value={venueId} onChange={event => setVenueId(event.target.value)}>{venues.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></FormField>
			<FormField label="Service date"><DateInput allowPast value={day} onChange={event => setDay(event.target.value)} /></FormField>
		</div>
		{day ? <Notice state={resource} retry={retry} /> : <p className="notice">Choose a service date.</p>}
		{data && <>
			<div className="stats">
				<div className="panel"><span>Active reservations</span><strong>{active.length}</strong></div>
				<div className="panel"><span>Guests booked</span><strong>{active.reduce((sum, booking) => sum + booking.guests, 0)}</strong></div>
				<div className="panel"><span>Peak demand</span><DemandBadge value={data.demand[0]?.venues.find(item => item.venueId === venueId)?.status ?? 'Tables available'} /></div>
			</div>
			<section className="panel dashboard-panel"><div className="spread"><h2>Reservations</h2><span className="muted">{prettyDay(day)}</span></div>
				{data.reservations.length ? <div className="table-scroll"><table><thead><tr><th>Time</th><th>Guest</th><th>Party</th><th>Status</th><th>Actions</th></tr></thead><tbody>
					{data.reservations.map(booking => <tr key={booking.id}><td>{booking.time}</td><td>{booking.name}{booking.offer && <small className="row-offer">{booking.offer}</small>}</td><td>{booking.guests}</td><td><span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span></td><td>{booking.status === 'Confirmed' && <div className="row-actions"><Button variant="outline" onClick={() => open({ type: 'seat', booking, manager: true })}>Seat</Button><Button variant="text" onClick={() => open({ type: 'cancel', booking, manager: true })}>Cancel</Button></div>}</td></tr>)}
				</tbody></table></div> : <p className="empty">No demo reservations for this service date.</p>}
			</section>
			<section className="panel dashboard-panel"><h2>Local demand</h2><p className="muted">Simulated demand from 18:30 to 20:00, including Roar reservations.</p>
				<div className="table-scroll"><table><thead><tr><th>Service date</th>{venues.map(([id, name]) => <th key={id}>{name}</th>)}</tr></thead><tbody>
					{data.demand.map(date => <tr key={date.day}><th scope="row">{prettyDay(date.day)}</th>{date.venues.map(item => <td key={item.venueId}><DemandBadge value={item.status} /></td>)}</tr>)}
				</tbody></table></div>
			</section>
			<div className="dashboard-bottom">
				<section className="panel dashboard-panel"><h2>Published offers</h2>
					{data.offers.length ? <ul className="published">{data.offers.map(offer => <li key={offer.day + offer.time}><div><strong>{offer.title}</strong><small>{prettyDay(offer.day)} · {offer.time}</small></div><div className="row-actions"><Button variant="outline" onClick={() => showOffer(offer)}>Edit</Button><Button variant="text" onClick={() => open({ type: 'remove', venueId, offer })}>Remove</Button></div></li>)}</ul> : <p className="empty">Publish an offer for a quiet service time to show it to diners.</p>}
				</section>
				<section className="panel dashboard-panel"><div className="spread"><h2>Guest reviews</h2><span><span className="stars">★</span> {(data.reviews.reduce((sum, review) => sum + review.rating, 0) / data.reviews.length).toFixed(1)}</span></div><ReviewList reviews={data.reviews} /></section>
			</div>
		</>}
	</Container>;
}

function ActionDialogView({ modal, close, open, finish }: { modal: ActionDialog; close: () => void; open: (dialog: ActionDialog) => void; finish: (message: string, next?: string) => void }) {
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [reviewRevision, setReviewRevision] = useState(0);
	const startCheckout = useBookingStore(state => state.startCheckout);
	const reviews = useResource<Review[]>(modal.type === 'reviews' ? `/venues/${modal.venue.id}/reviews` : null, reviewRevision);
	const titles: Record<ActionDialog['type'], string> = {
		times: modal.type === 'times' ? modal.venue.name : '',
		reviews: modal.type === 'reviews' ? `${modal.venue.name} reviews` : '',
		review: modal.type === 'review' ? (modal.booking.review ? 'Edit review' : `Review ${modal.booking.venueName}`) : '',
		cancel: modal.type === 'cancel' ? 'Cancel booking?' : '',
		seat: modal.type === 'seat' ? 'Mark guest as seated?' : '',
		offer: modal.type === 'offer' ? (modal.offer ? 'Edit offer' : 'Create an offer') : '',
		remove: 'Remove offer?'
	};
	const labels: Partial<Record<ActionDialog['type'], string>> = { review: 'Save review', offer: 'Publish offer', cancel: 'Cancel booking', seat: 'Mark as seated', remove: 'Remove offer' };

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy || modal.type === 'times' || modal.type === 'reviews')
			return;
		const data = Object.fromEntries(new FormData(event.currentTarget));
		setBusy(true);
		setError('');
		try {
			if (modal.type === 'review') {
				await api(`/bookings/${modal.booking.id}/review`, { method: 'POST', body: { ...bookingDetails(modal.booking), rating: Number(data.rating), comment: data.comment } });
				finish('Review saved.');
			} else if (modal.type === 'offer') {
				await api('/restaurant/offers', { method: 'POST', body: { venueId: modal.venueId, day: modal.offer?.day ?? data.day, time: modal.offer?.time ?? data.time, title: data.title } });
				finish('Offer published.');
			} else if (modal.type === 'remove') {
				await api(`/restaurant/offers?${query({ venueId: modal.venueId, day: modal.offer.day, time: modal.offer.time })}`, { method: 'DELETE' });
				finish('Offer removed.');
			} else {
				await api(`${modal.manager ? '/restaurant' : ''}/bookings/${modal.booking.id}/status`, { method: 'POST', body: { ...bookingDetails(modal.booking), action: modal.type } });
				finish(modal.type === 'seat' ? 'Guest marked as seated.' : 'Booking cancelled.');
			}
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not complete this action.');
			setBusy(false);
		}
	}

	return <Dialog title={titles[modal.type]} busy={busy} onClose={close}>
		{modal.type === 'reviews' ? <><Notice state={reviews} retry={() => setReviewRevision(value => value + 1)} />{reviews.data && <ReviewList reviews={reviews.data} />}</> :
			modal.type === 'times' ? <><p>{prettyDay(modal.day)} · Party of {modal.guests}</p><AvailabilitySlots venueName={modal.venue.name} slots={modal.available} onSelect={slot => {
				close();
				startCheckout({ venue: modal.venue, day: modal.day, guests: modal.guests, slot });
			}} /></> :
			<form className="dialog-form" onSubmit={submit}>
				{modal.type === 'review' && <>
					<FormField label="Rating"><select name="rating" required defaultValue={modal.booking.review?.rating ?? ''}><option value="">Choose a rating</option>{[5, 4, 3, 2, 1].map(value => <option key={value} value={value}>{value} {value === 1 ? 'star' : 'stars'}</option>)}</select></FormField>
					<FormField label="What was your visit like?"><textarea name="comment" required maxLength={600} rows={4} defaultValue={modal.booking.review?.comment ?? ''} /></FormField>
					<p className="muted">The review displays the first name from your booking.</p>
				</>}
				{modal.type === 'offer' && <>
					<FormField label="Offer title"><input name="title" required maxLength={100} defaultValue={modal.offer?.title ?? ''} placeholder="Two courses for £25" /></FormField>
					{modal.offer ? <p>{prettyDay(modal.offer.day)} · {modal.offer.time}</p> : <div className="form-row"><FormField label="Date"><input type="date" name="day" required min={today()} max={offsetDay(today(), 90)} defaultValue={modal.day} /></FormField><FormField label="Time"><TimeSelect /></FormField></div>}
				</>}
				{(modal.type === 'cancel' || modal.type === 'seat') && <p>{modal.booking.venueName} · {prettyDay(modal.booking.day)} at {modal.booking.time}</p>}
				{modal.type === 'remove' && <p>{modal.offer.title} · {prettyDay(modal.offer.day)} at {modal.offer.time}</p>}
				{error && <p className="error" role="alert">{error}</p>}
				<Button type="submit" disabled={busy}>{busy ? 'Working…' : labels[modal.type]}</Button>
			</form>}
	</Dialog>;
}

function App() {
	const [view, setView] = useState<View>(path);
	const [revision, setRevision] = useState(0);
	const account = useResource<AccountSettings>('/account', revision);
	const [modal, setModal] = useState<ActionDialog | null>(null);
	const [message, setMessage] = useState('');
	const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
	useEffect(() => {
		const changeView = () => {
			setView(path());
			window.scrollTo(0, 0);
		};
		window.addEventListener('hashchange', changeView);
		return () => {
			window.removeEventListener('hashchange', changeView);
			if (timer.current)
				clearTimeout(timer.current);
		};
	}, []);
	const retry = () => setRevision(value => value + 1);
	function finish(text: string, next?: string) {
		setModal(null);
		retry();
		if (next)
			location.hash = next;
		setMessage(text);
		if (timer.current)
			clearTimeout(timer.current);
		timer.current = setTimeout(() => setMessage(''), 5000);
	}

	return <>
		<a className="skip-link" href="#main" onClick={event => { event.preventDefault(); const main = document.getElementById('main'); main?.setAttribute('tabindex', '-1'); main?.focus(); }}>Skip to content</a>
		<header className="topbar"><Container className="topbar-inner"><a className="wordmark" href="#explore" aria-label="Roar home">roar<span>.</span></a><div className="header-actions"><nav aria-label="Main navigation">{nav.map(([id, label]) => <a key={id} className={id === 'restaurant' ? 'nav-dashboard' : undefined} href={`#${id}`} aria-current={view === id ? 'page' : undefined}>{label}{id === 'restaurant' && <span aria-hidden="true">→</span>}</a>)}</nav><AccountMenu account={account} retry={retry} /></div></Container></header>
		{view === 'explore' && <DiscoveryPage revision={revision} retry={retry} open={setModal} />}
		{view === 'bookings' && <MyBookings revision={revision} retry={retry} open={setModal} />}
		{view === 'restaurant' && <Dashboard revision={revision} retry={retry} open={setModal} />}
		{view === 'venue' && venuePath() && <RestaurantPage venueId={venuePath()!} revision={revision} retry={retry} account={account} onReview={booking => setModal({ type: 'review', booking })} />}
		{view === 'profile' && <ProfilePage account={account} revision={revision} retry={retry} />}
		{view === 'settings' && <SettingsPage account={account} retry={retry} />}
		{view === 'gallery' && <ComponentGallery />}
		<Container as="footer" className="footer"><a className="wordmark" href="#explore" aria-label="Roar home">roar<span>.</span></a><p>Swansea demo · Fictional restaurants</p></Container>
		<div className={message ? 'toast visible' : 'toast'} role="status">{message}</div>
		{modal && <ActionDialogView key={modal.type} modal={modal} close={() => setModal(null)} open={setModal} finish={finish} />}
		<CheckoutDialog onFinish={finish} revision={revision} retry={retry} account={account} />
	</>;
}

const root = document.getElementById('root');
if (!root)
	throw new Error('Roar root element was not found.');
createRoot(root).render(<StrictMode><App /></StrictMode>);
