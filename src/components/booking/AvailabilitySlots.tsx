import type { AvailabilitySlot } from '../../types/api';
import { Button } from '../ui/Button';

interface AvailabilitySlotsProps {
	venueName: string;
	slots: AvailabilitySlot[];
	onSelect: (slot: AvailabilitySlot) => void;
}

export function AvailabilitySlots({ venueName, slots, onSelect }: AvailabilitySlotsProps) {
	return <div className="slots">{slots.length ? slots.map(slot =>
		<Button variant="slot" key={slot.time} aria-label={`Book ${venueName} at ${slot.time}`} onClick={() => onSelect(slot)}>{slot.time}</Button>
	) : <span className="muted">No times for this party size.</span>}</div>;
}
