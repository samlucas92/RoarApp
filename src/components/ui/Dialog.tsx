import { useEffect, useRef, type ReactNode } from 'react';
import { Button } from './Button';

interface DialogProps {
	title: string;
	busy?: boolean;
	onClose: () => void;
	children: ReactNode;
}

export function Dialog({ title, busy = false, onClose, children }: DialogProps) {
	const dialog = useRef<HTMLDialogElement>(null);
	useEffect(() => {
		const element = dialog.current;
		const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		element?.showModal();
		return () => {
			element?.close();
			previousFocus?.focus();
		};
	}, []);

	return <dialog ref={dialog} aria-labelledby="dialog-title" onCancel={event => {
		event.preventDefault();
		if (!busy)
			onClose();
	}}>
		<div className="dialog-heading">
			<h2 id="dialog-title">{title}</h2>
			<Button variant="icon" type="button" onClick={onClose} disabled={busy} aria-label="Close dialogue">×</Button>
		</div>
		{children}
	</dialog>;
}
