import { useEffect, useRef, useState, type FormEvent } from 'react';
import { loginAccount, registerAccount, resendVerification, signOutAccount, verifyAccountEmail } from '../../api/account';
import { apiUrl } from '../../api/client';
import { useResource, type Resource } from '../../api/useResource';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { Notice } from '../../components/ui/Notice';
import type { AccountSettings } from '../../types/api';

interface AccountPanelProps {
	revision: number;
	retry: () => void;
	resource?: Resource<AccountSettings>;
	embedded?: boolean;
}

export function AccountPanel({ revision, retry, resource, embedded = false }: AccountPanelProps) {
	const fetchedAccount = useResource<AccountSettings>(resource ? null : '/account', revision);
	const account = resource ?? fetchedAccount;
	const [mode, setMode] = useState<'login' | 'register'>('login');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [message, setMessage] = useState('');
	const [pendingEmail, setPendingEmail] = useState('');
	const verificationStarted = useRef(false);

	useEffect(() => {
		const token = new URL(location.href).searchParams.get('verify');
		if (!token || verificationStarted.current)
			return;
		verificationStarted.current = true;
		setBusy(true);
		verifyAccountEmail(token).then(() => {
			setMessage('Email verified. Your Roar account is ready.');
			const url = new URL(location.href);
			url.searchParams.delete('verify');
			history.replaceState(history.state, '', url);
			retry();
		}).catch((failure: unknown) => {
			setError(failure instanceof Error ? failure.message : 'Could not verify your email.');
		}).finally(() => setBusy(false));
	}, [retry]);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const data = new FormData(event.currentTarget);
		const email = String(data.get('email') ?? '');
		setBusy(true);
		setError('');
		setMessage('');
		try {
			if (mode === 'register' && account.data?.emailEnabled) {
				const response = await registerAccount({ name: String(data.get('name') ?? ''), email, password: String(data.get('password') ?? '') });
				setPendingEmail(email);
				setMessage(response.message);
			} else {
				await loginAccount({ email, password: String(data.get('password') ?? '') });
				setMessage('Signed in.');
				retry();
			}
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not update your account.');
		} finally {
			setBusy(false);
		}
	}

	async function resend() {
		setBusy(true);
		setError('');
		try {
			const response = await resendVerification(pendingEmail);
			setMessage(response.message);
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not resend the verification email.');
		} finally {
			setBusy(false);
		}
	}

	async function signOut() {
		setBusy(true);
		setError('');
		try {
			await signOutAccount();
			setMessage('Signed out.');
			retry();
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : 'Could not sign out.');
		} finally {
			setBusy(false);
		}
	}

	return <section className={`panel account-panel${embedded ? ' embedded' : ''}`} aria-label="Roar account">
		<h2>Your account</h2>
		<Notice state={account} retry={retry} />
		{account.data?.signedIn ? <div className="account-summary">
			<p><strong>{account.data.name ?? 'Roar diner'}</strong>{account.data.email ? <> · {account.data.email}</> : null}</p>
			<p className="muted">Signed in with {account.data.authenticationProvider === 'email' ? 'email and password' : 'Google'}.</p>
			<Button variant="text" disabled={busy} onClick={signOut}>Sign out</Button>
		</div> : account.data ? <>
			{!account.data.emailEnabled && <p className="muted account-message">New email accounts are temporarily unavailable. Existing verified accounts can still sign in.</p>}
			<div className="filters account-tabs" aria-label="Account action">
				<Button variant="chip" aria-pressed={mode === 'login'} onClick={() => setMode('login')}>Sign in</Button>
				{account.data.emailEnabled && <Button variant="chip" aria-pressed={mode === 'register'} onClick={() => setMode('register')}>Create account</Button>}
			</div>
			<form className="account-form" onSubmit={submit}>
				{mode === 'register' && account.data.emailEnabled && <FormField label="Name"><input name="name" autoComplete="name" required maxLength={80} /></FormField>}
				<FormField label="Email"><input name="email" type="email" autoComplete="email" required maxLength={254} /></FormField>
				<FormField label="Password"><input name="password" type="password" autoComplete={mode === 'register' && account.data.emailEnabled ? 'new-password' : 'current-password'} required minLength={10} maxLength={128} /></FormField>
				<Button disabled={busy}>{busy ? 'Working…' : mode === 'register' && account.data.emailEnabled ? 'Create account' : 'Sign in'}</Button>
			</form>
			{account.data.configured && <a className="outline account-google" href={apiUrl('/account/google/sign-in')}>Continue with Google</a>}
		</> : null}
		{message && <p className="account-message" role="status">{message}</p>}
		{pendingEmail && account.data?.emailEnabled && <Button variant="text" disabled={busy} onClick={resend}>Resend verification email</Button>}
		{error && <p className="error" role="alert">{error}</p>}
	</section>;
}
