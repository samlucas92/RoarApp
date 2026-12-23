import { useMemo, useState } from 'react';
import { useDiscovery } from '../../api/discovery';
import { useResource, type Resource } from '../../api/useResource';
import { AvailabilitySlots } from '../../components/booking/AvailabilitySlots';
import { Container } from '../../components/layout/Container';
import { ReviewList } from '../../components/restaurant/ReviewList';
import { Button } from '../../components/ui/Button';
import { DateInput } from '../../components/ui/DateInput';
import { FormField } from '../../components/ui/FormField';
import { Notice } from '../../components/ui/Notice';
import { useBookingStore } from '../../stores/bookingStore';
import type { AccountSettings, Booking, Review } from '../../types/api';
import { offsetDay, prettyDay, today } from '../../utils/date';
import { allMenuItems, restaurantContent } from './restaurantContent';
import { TakeawayCheckoutDialog } from './TakeawayCheckoutDialog';

interface RestaurantPageProps {
	venueId: string;
	revision: number;
	retry: () => void;
	account: Resource<AccountSettings>;
	onReview: (booking: Booking) => void;
}

export function RestaurantPage({ venueId, revision, retry, account, onReview }: RestaurantPageProps) {
	const content = restaurantContent[venueId];
	const [day, setDay] = useState(offsetDay(today(), 1));
	const [guests, setGuests] = useState(2);
	const [basket, setBasket] = useState<Record<string, number>>({});
	const [checkoutOpen, setCheckoutOpen] = useState(false);
	const [confirmation, setConfirmation] = useState<{ reference: string; collectionTime: string } | null>(null);
	const discovery = useDiscovery(day, revision);
	const reviews = useResource<Review[]>(content ? `/venues/${venueId}/reviews` : null, revision);
	const bookings = useResource<Booking[]>(account.data?.signedIn ? '/bookings' : null, revision);
	const startCheckout = useBookingStore(state => state.startCheckout);
	const row = discovery.data?.find(item => item.venue.id === venueId);
	const menuItems = useMemo(() => content ? allMenuItems(content) : [], [content]);
	const basketItems = menuItems.flatMap(item => basket[item.id] ? [{ item, quantity: basket[item.id] }] : []);
	const total = basketItems.reduce((sum, { item, quantity }) => sum + item.price * quantity, 0);
	const available = row?.times.filter(slot => slot.remaining >= guests) ?? [];
	const reviewBooking = bookings.data?.find(booking => booking.venueId === venueId && booking.status === 'Seated' && !booking.review)
		?? bookings.data?.find(booking => booking.venueId === venueId && booking.status === 'Seated');

	if (!content)
		return <Container as="main" className="inside"><div className="notice"><p>Restaurant not found.</p><a className="outline" href="#explore">Back to restaurants</a></div></Container>;

	function changeQuantity(id: string, change: number) {
		setConfirmation(null);
		setBasket(current => {
			const quantity = Math.max(0, (current[id] ?? 0) + change);
			const next = { ...current };
			if (quantity)
				next[id] = quantity;
			else
				delete next[id];
			return next;
		});
	}

	return <main id="main" className="restaurant-page">
		<Container>
			<a className="back-link" href="#explore">← All restaurants</a>
			<div className="restaurant-hero-copy">
				<div><p className="eyebrow"><span aria-hidden="true">●</span> {content.area} · {content.cuisine}</p><h1>{content.name}</h1><p>{content.strapline}</p></div>
				<div className="restaurant-facts">{row && <span><strong>{row.rating.toFixed(1)} ★</strong> {row.reviewCount} reviews</span>}<span>{content.address}</span><span>{content.hours}</span></div>
			</div>
			<div className="restaurant-gallery">{content.images.map((image, index) => <img key={image.src} className={index === 0 ? 'gallery-main' : undefined} src={image.src} alt={image.alt} />)}</div>

			<div className="restaurant-sections">
				<section className="restaurant-main-column" aria-labelledby="menu-heading">
					<div className="section-title"><p className="eyebrow">Takeaway</p><h2 id="menu-heading">Menu</h2><p>Choose your favourites for collection. Dietary labels are a demo—contact the restaurant about allergens.</p></div>
					{content.menu.map(section => <section className="menu-section" key={section.name}>
						<h3>{section.name}</h3>
						<div className="menu-items">{section.items.map(item => <article className="menu-item" key={item.id}>
							<div><div className="spread"><h4>{item.name}</h4><strong>£{item.price.toFixed(2)}</strong></div><p>{item.description}</p>{item.diet && <small>{item.diet}</small>}</div>
							{basket[item.id] ? <div className="quantity-control" aria-label={`${item.name} quantity`}><Button variant="outline" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</Button><span>{basket[item.id]}</span><Button variant="outline" aria-label={`Add another ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</Button></div> : <Button variant="outline" onClick={() => changeQuantity(item.id, 1)}>Add</Button>}
						</article>)}</div>
					</section>)}
				</section>

				<aside className="restaurant-side-column">
					<section className="panel booking-widget" aria-labelledby="book-heading">
						<h2 id="book-heading">Book a table</h2>
						<div className="form-row"><FormField label="Date"><DateInput value={day} onChange={event => setDay(event.target.value)} /></FormField><FormField label="Party size"><select value={guests} onChange={event => setGuests(Number(event.target.value))}>{Array.from({ length: 8 }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select></FormField></div>
						<p className="muted">{prettyDay(day)} · {guests} {guests === 1 ? 'guest' : 'guests'}</p>
						<Notice state={discovery} retry={retry} />
						{row && <AvailabilitySlots venueName={row.venue.name} slots={available} onSelect={slot => startCheckout({ venue: row.venue, slot, day, guests })} />}
					</section>

					<section className="panel basket" aria-labelledby="basket-heading">
						<h2 id="basket-heading">Your takeaway</h2>
						{basketItems.length ? <><ul>{basketItems.map(({ item, quantity }) => <li key={item.id}><span>{quantity} × {item.name}</span><strong>£{(item.price * quantity).toFixed(2)}</strong></li>)}</ul><div className="basket-total"><span>Total</span><strong>£{total.toFixed(2)}</strong></div>{account.data?.signedIn ? <Button onClick={() => setCheckoutOpen(true)}>Checkout</Button> : <a className="primary" href="#profile">Sign in to order</a>}</> : !confirmation && <p className="empty">Add dishes from the menu to start an order.</p>}
						{confirmation && <div className="order-confirmation" role="status"><strong>Order confirmed</strong><span>{confirmation.reference}</span><p>Collect from {confirmation.collectionTime}.</p></div>}
					</section>
				</aside>
			</div>

			<section className="restaurant-reviews" aria-labelledby="reviews-heading">
				<div className="section-title"><p className="eyebrow">Diner feedback</p><h2 id="reviews-heading">Reviews</h2></div>
				{account.data?.signedIn ? reviewBooking ? <Button variant="outline" onClick={() => onReview(reviewBooking)}>{reviewBooking.review ? 'Edit your review' : 'Write a review'}</Button> : <p className="muted">You can review this restaurant after it marks your booking as seated.</p> : <p className="muted"><a href="#profile">Sign in</a> to review a completed visit.</p>}
				<Notice state={reviews} retry={retry} />
				{reviews.data && (reviews.data.length ? <ReviewList reviews={reviews.data} /> : <p className="empty">No reviews yet.</p>)}
			</section>
		</Container>
		{checkoutOpen && <TakeawayCheckoutDialog items={basketItems} total={total} onClose={() => setCheckoutOpen(false)} onComplete={(reference, collectionTime) => {
			setCheckoutOpen(false);
			setBasket({});
			setConfirmation({ reference, collectionTime });
		}} />}
	</main>;
}
