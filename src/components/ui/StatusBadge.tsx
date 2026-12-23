interface StatusBadgeProps {
	children: string;
	tone?: 'default' | 'busy' | 'full' | 'cancelled' | 'seated';
	className?: string;
}

export function StatusBadge({ children, tone = 'default', className = 'tag' }: StatusBadgeProps) {
	return <span className={`${className} ${tone === 'default' ? '' : tone}`.trim()}>{children}</span>;
}

export function DemandBadge({ value }: { value: string }) {
	const tone = value === 'Busy at peak' ? 'busy' : value === 'Peak full' ? 'full' : 'default';
	return <StatusBadge tone={tone}>{value}</StatusBadge>;
}
