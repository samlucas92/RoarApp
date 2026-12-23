import type { Review } from '../../types/api';

export function ReviewList({ reviews }: { reviews: Review[] }) {
	return <ul className="reviews">{reviews.map((review, index) =>
		<li key={index}>
			<div className="spread"><strong>{review.name}</strong><span className="stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span></div>
			<small>{review.sample ? 'Sample review' : 'Verified booking'}</small>
			<p>{review.comment}</p>
		</li>)}</ul>;
}
