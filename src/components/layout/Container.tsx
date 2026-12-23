import type { ElementType, ReactNode } from 'react';

interface ContainerProps {
	as?: ElementType;
	className?: string;
	children: ReactNode;
}

export function Container({ as: Component = 'div', className = '', children }: ContainerProps) {
	return <Component className={`wrap ${className}`.trim()}>{children}</Component>;
}
