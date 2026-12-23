import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import type { MenuItem } from './restaurantContent';

interface TakeawayCheckoutDialogProps {
	items: Array<{ item: MenuItem; quantity: number }>;
	total: number;
	onClose: () => void;
	onComplete: (reference: string, collectionTime: string) => void;
}

export function TakeawayCheckoutDialog({ items, total, onClose, onComplete }: TakeawayCheckoutDialogProps) {
	const [busy, setBusy] = useState(false);
	async function complete() {
		setBusy(true);
		await new Promise(resolve => setTimeout(resolve, 700));
		const reference = `ROAR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
		const collectionTime = new Date(Date.now() + 30 * 60 * 1000).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
		onComplete(reference, collectionTime);
	}

	return <Dialog title="Demo Stripe checkout" busy={busy} onClose={onClose}>
		<div className="stripe-demo">
			<p className="demo-badge">Demo payment</p>
			<p>This simulates a successful Stripe payment. No card details are collected and no charge is made.</p>
			<ul>{items.map(({ item, quantity }) => <li key={item.id}><span>{quantity} × {item.name}</span><strong>£{(item.price * quantity).toFixed(2)}</strong></li>)}</ul>
			<div className="basket-total"><span>Total</span><strong>£{total.toFixed(2)}</strong></div>
			<Button disabled={busy} onClick={complete}>{busy ? 'Processing demo payment…' : `Pay £${total.toFixed(2)} with Stripe`}</Button>
		</div>
	</Dialog>;
}
