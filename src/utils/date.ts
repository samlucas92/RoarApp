const localDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' });

export const today = () => localDay.format(new Date()).split('/').reverse().join('-');

export function offsetDay(day: string, offset: number) {
	const date = new Date(day + 'T12:00:00Z');
	date.setUTCDate(date.getUTCDate() + offset);
	return date.toISOString().slice(0, 10);
}

export const prettyDay = (day: string) => new Intl.DateTimeFormat('en-GB', {
	weekday: 'short',
	day: 'numeric',
	month: 'short',
	timeZone: 'UTC'
}).format(new Date(day + 'T12:00:00Z'));
