import type { AvailabilitySlot, ExploreVenue } from '../../types/api';
import { AvailabilitySlots } from '../booking/AvailabilitySlots';
import { Button } from '../ui/Button';
import { DemandBadge } from '../ui/StatusBadge';

interface RestaurantCardProps {
	row: ExploreVenue;
	featured: AvailabilitySlot[];
	available: AvailabilitySlot[];
	offers: AvailabilitySlot[];
	onBook: (slot: AvailabilitySlot) => void;
	onReviews: () => void;
	onAllTimes: () => void;
}

export function RestaurantCard({ row, featured, available, offers, onBook, onReviews, onAllTimes }: RestaurantCardProps) {
	const { venue, rating, reviewCount, demand } = row;
	return <article className="restaurant-card">
		<div className="card-image"><a href={`#venue/${venue.id}`} aria-label={`View ${venue.name}`}><img src={`/images/${venue.image}`} alt="" /></a><DemandBadge value={demand} /></div>
		<div className="card-body">
			<div className="spread card-meta">
				<span>{venue.area} · {venue.cuisine} · {venue.price}</span>
				<Button variant="text" className="rating-button" aria-label={`Read ${reviewCount} reviews for ${venue.name}`} onClick={onReviews}>
					<span className="stars" aria-hidden="true">★</span> {rating.toFixed(1)} <span>({reviewCount})</span>
				</Button>
			</div>
			<h3><a href={`#venue/${venue.id}`}>{venue.name}</a></h3>
			<p className="description">{venue.description}</p>
			{!!offers.length && <div className="offers">{offers.map(slot =>
				<Button variant="text" className="offer-link" key={slot.time} onClick={() => onBook(slot)}>{slot.time} · {slot.offer}</Button>
			)}</div>}
			<AvailabilitySlots venueName={venue.name} slots={featured} onSelect={onBook} />
			<div className="card-actions"><a className="text-button restaurant-link" href={`#venue/${venue.id}`}>View restaurant <span aria-hidden="true">→</span></a>{available.length > featured.length && <Button variant="text" className="more" onClick={onAllTimes}>See all times <span aria-hidden="true">→</span></Button>}</div>
		</div>
	</article>;
}
