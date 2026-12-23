import { useState, type FormEvent } from 'react';
import { ApiError } from '../../api/client';
import { createBooking } from '../../api/bookings';
import type { Resource } from '../../api/useResource';
import { ClashWarningPanel } from '../../components/booking/ClashWarningPanel';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import { FormField } from '../../components/ui/FormField';
import { Notice } from '../../components/ui/Notice';
import { AccountPanel } from '../account/AccountPanel';
import { useBookingStore } from '../../stores/bookingStore';
import type { AccountSettings } from '../../types/api';
import { prettyDay } from '../../utils/date';

interface CheckoutDialogProps {
	onFinish: (message: string, next?: string) => void;
	revision: number;
	retry: () => void;
	account: Resource<AccountSettings>;
}

export function CheckoutDialog({ onFinish, revision, retry, account }: CheckoutDialogProps) {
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
				guests: Number(data.get('guests')),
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
	const settings = account.data;
	if (!settings)
		return <Dialog title={`Book ${venue.name}`} onClose={closeCheckout}>
			<Notice state={account} retry={retry} />
		</Dialog>;
	if (!settings.signedIn)
		return <Dialog title={`Sign in to book ${venue.name}`} onClose={closeCheckout}>
			<p className="checkout-intro">Sign in or create an account to continue with this reservation.</p>
			<AccountPanel revision={revision} retry={retry} resource={account} embedded />
		</Dialog>;

	return <Dialog title={`Book ${venue.name}`} busy={busy} onClose={closeCheckout}>
		<form className="dialog-form" onSubmit={submit}>
			<p>{prettyDay(day)} · {slot.time}</p>
			{slot.offer && <p className="offer-text">{slot.offer}</p>}
			<FormField label="Number of people"><select name="guests" required defaultValue={guests} onChange={() => setWarnings([])}>{Array.from({ length: 8 }, (_, index) => index + 1).map(value => <option key={value} value={value}>{value} {value === 1 ? 'person' : 'people'}</option>)}</select></FormField>
			<FormField label="Name for the booking"><input name="name" autoComplete="name" required maxLength={80} defaultValue={settings.name ?? ''} onChange={() => setWarnings([])} /></FormField>
			<FormField label="Contact email"><input name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={settings.email ?? ''} onChange={() => setWarnings([])} /></FormField>
			{error && <p className="error" role="alert">{error}</p>}
			<ClashWarningPanel warnings={warnings} />
			<Button type="submit" disabled={busy} value={warnings.length ? 'continue' : 'submit'}>{busy ? 'Checking…' : warnings.length ? 'Book anyway' : 'Confirm reservation'}</Button>
		</form>
	</Dialog>;
}
