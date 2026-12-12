import type { ReactNode } from "react";

interface IconProps {
    className?: string;
}

function Svg({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}

export function TicketIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M3 9a3 3 0 0 0 0 6v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2Z" />
            <path d="M13 5v2M13 17v2M13 11v2" />
        </Svg>
    );
}

export function SearchIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
        </Svg>
    );
}

export function CalendarIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M8 3v4M16 3v4M3 10h18" />
        </Svg>
    );
}

export function MapPinIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
        </Svg>
    );
}

export function UsersIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
        </Svg>
    );
}

export function PlusIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M12 5v14M5 12h14" />
        </Svg>
    );
}

export function MinusIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M5 12h14" />
        </Svg>
    );
}

export function TrashIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6" />
        </Svg>
    );
}

export function PencilIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
        </Svg>
    );
}

export function CloseIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M18 6 6 18M6 6l12 12" />
        </Svg>
    );
}

export function LogoutIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </Svg>
    );
}

export function MenuIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M4 6h16M4 12h16M4 18h16" />
        </Svg>
    );
}

export function ArrowRightIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </Svg>
    );
}

export function SparklesIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
            <path d="M19 15l.9 2.4L22 18l-2.1.6L19 21l-.9-2.4L16 18l2.1-.6Z" />
        </Svg>
    );
}

export function CheckIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="m20 6-11 11-5-5" />
        </Svg>
    );
}

export function AlertIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v5M12 16.5v.01" />
        </Svg>
    );
}

export function FilterIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M3 5h18l-7 8v5l-4 2v-7Z" />
        </Svg>
    );
}

export function ClockIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
        </Svg>
    );
}

export function ShieldIcon({ className }: IconProps) {
    return (
        <Svg className={className}>
            <path d="M12 3 4 6v6c0 5 3.4 8 8 9 4.6-1 8-4 8-9V6Z" />
            <path d="m9 12 2 2 4-4" />
        </Svg>
    );
}
