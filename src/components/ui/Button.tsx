import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'outline' | 'text' | 'chip' | 'slot' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: ButtonVariant;
	children: ReactNode;
}

const classes: Record<ButtonVariant, string> = {
	primary: 'primary',
	outline: 'outline',
	text: 'text-button',
	chip: 'chip',
	slot: 'slot',
	icon: 'icon-button'
};

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
	return <button className={`${classes[variant]} ${className}`.trim()} {...props}>{children}</button>;
}
