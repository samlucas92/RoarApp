import { useEffect, useRef, useState } from 'react';
import type { Resource } from '../../api/useResource';
import { signOutAccount } from '../../api/account';
import type { AccountSettings } from '../../types/api';

interface AccountMenuProps {
	account: Resource<AccountSettings>;
	retry: () => void;
}

export function AccountMenu({ account, retry }: AccountMenuProps) {
	const [open, setOpen] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const menu = useRef<HTMLDivElement>(null);
	const settings = account.data;

	useEffect(() => {
		if (!open)
			return;
		const closeOutside = (event: PointerEvent) => {
			if (menu.current && !menu.current.contains(event.target as Node))
				setOpen(false);
		};
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key === 'Escape')
				setOpen(false);
		};
		document.addEventListener('pointerdown', closeOutside);
		document.addEventListener('keydown', closeOnEscape);
		return () => {
			document.removeEventListener('pointerdown', closeOutside);
			document.removeEventListener('keydown', closeOnEscape);
		};
	}, [open]);

	async function signOut() {
		setBusy(true);
		setError('');
		try {
			await signOutAccount();
			setOpen(false);
			location.hash = 'explore';
			retry();
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not sign out.');
		} finally {
			setBusy(false);
		}
	}

	const close = () => setOpen(false);
	return <div className="account-menu" ref={menu}>
		<button className="account-trigger" type="button" aria-label={settings?.signedIn ? 'Open account menu' : 'Sign in or create an account'} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen(value => !value)}>
			<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 8a7 7 0 0 0-14 0" /></svg>
		</button>
		{open && <div className="account-dropdown" role="menu">
			{settings?.signedIn ? <>
				<div className="account-menu-summary">
					<strong>{settings.name ?? 'Roar diner'}</strong>
					{settings.email && <span>{settings.email}</span>}
				</div>
				<a href="#profile" role="menuitem" onClick={close}>Profile</a>
				<a href="#settings" role="menuitem" onClick={close}>Settings</a>
				<button type="button" role="menuitem" disabled={busy} onClick={signOut}>{busy ? 'Signing out…' : 'Sign out'}</button>
			</> : <>
				<p>Sign in to reserve tables and manage your bookings.</p>
				<a href="#profile" role="menuitem" onClick={close}>Sign in or create account</a>
			</>}
			{error && <p className="error" role="alert">{error}</p>}
		</div>}
	</div>;
}
