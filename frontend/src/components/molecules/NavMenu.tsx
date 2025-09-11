// src/components/molecules/NavMenu.tsx
export interface NavMenuProps {
    items: NavMenuItem[];
    className?: string;
}
  
export interface NavMenuItem {
    label: string;
    href: string;
    children?: NavMenuItem[];
}