import { AvailabilitySlots } from '../../components/booking/AvailabilitySlots';
import { ClashWarningPanel } from '../../components/booking/ClashWarningPanel';
import { Container } from '../../components/layout/Container';
import { Button } from '../../components/ui/Button';
import { FormField } from '../../components/ui/FormField';
import { DemandBadge, StatusBadge } from '../../components/ui/StatusBadge';

export function ComponentGallery() {
	return <main id="main"><Container className="inside gallery">
		<div className="page-heading"><h1>Component gallery</h1><p>Development-only representative states.</p></div>
		<section className="panel gallery-section"><h2>Actions</h2><div className="row-actions"><Button>Primary action</Button><Button variant="outline">Secondary</Button><Button variant="text">Text action</Button><Button disabled>Working…</Button></div></section>
		<section className="panel gallery-section"><h2>Fields</h2><div className="form-row"><FormField label="Text field"><input placeholder="Sample value" /></FormField><FormField label="Selection"><select defaultValue="one"><option value="one">First option</option><option value="two">Second option</option></select></FormField></div></section>
		<section className="panel gallery-section"><h2>Status</h2><div className="row-actions"><DemandBadge value="Tables available" /><DemandBadge value="Busy at peak" /><DemandBadge value="Peak full" /><StatusBadge className="status" tone="seated">Seated</StatusBadge><StatusBadge className="status" tone="cancelled">Cancelled</StatusBadge></div></section>
		<section className="panel gallery-section"><h2>Availability</h2><AvailabilitySlots venueName="Fig & Field" slots={[{ time: '18:00', remaining: 4, offer: null }, { time: '19:30', remaining: 2, offer: null }]} onSelect={() => undefined} /></section>
		<section className="panel gallery-section"><h2>Clash warning</h2><ClashWarningPanel warnings={["You already have a Roar booking at The Tide Room at 18:00.", "Your Google Calendar shows you’re busy during this booking."]} /></section>
		<section className="notice"><p>Empty state: no results are available for this selection.</p><Button>Explore restaurants</Button></section>
	</Container></main>;
}
