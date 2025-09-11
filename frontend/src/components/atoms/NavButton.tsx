// src/components/atoms/NavButton.tsx
export interface NavButtonProps {
    children: React.ReactNode;
    onClick?: () => void;
    variant?: 'default' | 'outline' | 'ghost';
    className?: string;
}