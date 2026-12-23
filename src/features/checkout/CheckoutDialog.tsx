import { useState, type FormEvent } from 'react';
import { ApiError } from '../../api/client';
import { createBooking } from '../../api/bookings';
import { ClashWarningPanel } from '../../components/booking/ClashWarningPanel';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { useBookingStore } from '../../stores/bookingStore';
import { prettyDay } from '../../utils/date';

interface CheckoutDialogProps {
	onFinish: (message: string, next?: string) => void;
}

export function CheckoutDialog({ onFinish }: CheckoutDialogProps) {
	const checkout = useBookingStore(state => state.checkout);
	const closeCheckout = useBookingStore(state => state.closeCheckout);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [warnings, setWarnings] = useState<string[]>([]);
	if (!checkout)
		return null;
	const { venue, slot, day, guests } = checkout;

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy)
			return;
		const data = new FormData(event.currentTarget);
		const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
		setBusy(true);
		setError('');
		try {
			await createBooking({
				venueId: venue.id,
				day,
				time: slot.time,
				guests,
				name: String(data.get('name') ?? ''),
				email: String(data.get('email') ?? ''),
				continueWithClash: submitter?.value === 'continue'
			});
			closeCheckout();
			onFinish('Reservation confirmed.', 'bookings');
		} catch (failure) {
			if (failure instanceof ApiError && failure.warnings.length) {
				setWarnings(failure.warnings);
				setError('');
			} else {
				setWarnings([]);
				setError(failure instanceof Error ? failure.message : 'Could not create the booking.');
			}
			setBusy(false);
		}
	}

	return <Dialog title={`Book ${venue.name}`} busy={busy} onClose={closeCheckout}>
		<form className="dialog-form" onSubmit={submit}>
			<p>{prettyDay(day)} · {slot.time} · Party of {guests}</p>
			{slot.offer && <p className="offer-text">{slot.offer}</p>}
			<FormField label="Name for the booking"><input name="name" required maxLength={80} placeholder="Use a sample name" onChange={() => setWarnings([])} /></FormField>
			<FormField label="Email for confirmation"><input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" onChange={() => setWarnings([])} /></FormField>
			{error && <p className="error" role="alert">{error}</p>}
			<ClashWarningPanel warnings={warnings} />
			<Button type="submit" disabled={busy} value={warnings.length ? 'continue' : 'submit'}>{busy ? 'Checking…' : warnings.length ? 'Book anyway' : 'Confirm reservation'}</Button>
		</form>
	</Dialog>;
}
