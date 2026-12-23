import type { ChangeEventHandler } from 'react';
import { offsetDay, today } from '../../utils/date';

interface DateInputProps {
	value: string;
	onChange: ChangeEventHandler<HTMLInputElement>;
	name?: string;
	allowPast?: boolean;
}

export function DateInput({ value, onChange, name = 'day', allowPast = false }: DateInputProps) {
	return <input name={name} type="date" required min={allowPast ? undefined : today()} max={offsetDay(today(), 90)} value={value} onChange={onChange} />;
}
