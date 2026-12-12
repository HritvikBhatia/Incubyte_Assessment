import { Schema, Types, model, type Model } from "mongoose";

export type BookingStatus = "confirmed" | "cancelled";

export interface IBooking {
    user: Types.ObjectId;
    event: Types.ObjectId;
    tickets: number;
    totalPrice: number;
    bookedAt: Date;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
    {
        user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        event: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
        tickets: { type: Number, required: true, min: 1 },
        totalPrice: { type: Number, required: true, min: 0 },
        bookedAt: { type: Date, required: true, default: () => new Date() },
        status: {
            type: String,
            enum: ["confirmed", "cancelled"],
            default: "confirmed",
        },
    },
    { timestamps: true },
);

export const Booking = model<IBooking>("Booking", bookingSchema) as Model<IBooking>;
