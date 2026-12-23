import type { ChangeEventHandler } from 'react';

export const times = ['17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'];

interface TimeSelectProps {
	value?: string;
	onChange?: ChangeEventHandler<HTMLSelectElement>;
	name?: string;
}

export function TimeSelect({ value, onChange, name = 'time' }: TimeSelectProps) {
	return <select name={name} value={value} onChange={onChange}>{times.map(time => <option key={time}>{time}</option>)}</select>;
}
