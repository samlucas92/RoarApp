interface ClashWarningPanelProps {
	warnings: string[];
}

export function ClashWarningPanel({ warnings }: ClashWarningPanelProps) {
	if (!warnings.length)
		return null;
	return <section className="clash-warning" aria-live="polite">
		<strong>Possible booking clash</strong>
		<ul>{warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
		<p>Close to choose another time, or continue if this booking is intentional.</p>
	</section>;
}
