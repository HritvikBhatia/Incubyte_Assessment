export type Role = "user" | "admin";

export interface User {
    _id: string;
    name: string;
    email: string;
    role: Role;
    createdAt?: string;
    updatedAt?: string;
}

export interface EventItem {
    _id: string;
    code: string;
    name: string;
    venue: string;
    category: string;
    date: string;
    price: number;
    seatsAvailable: number;
    createdAt?: string;
    updatedAt?: string;
}

export type BookingStatus = "confirmed" | "cancelled";

export interface Booking {
    _id: string;
    user: string;
    event: EventItem;
    tickets: number;
    totalPrice: number;
    bookedAt: string;
    status: BookingStatus;
}

export interface AuthResponse {
    token: string;
    user: User;
}

export interface EventPayload {
    code: string;
    name: string;
    venue: string;
    category: string;
    date: string;
    price: number;
    seatsAvailable: number;
}
