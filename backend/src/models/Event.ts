import { Schema, model, type Model } from "mongoose";

export interface IEvent {
    code: string;
    name: string;
    venue: string;
    category: string;
    date: Date;
    price: number;
    seatsAvailable: number;
    createdAt: Date;
    updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
    {
        code: { type: String, required: true, unique: true, uppercase: true, trim: true },
        name: { type: String, required: true, trim: true },
        venue: { type: String, required: true, trim: true },
        category: { type: String, required: true, trim: true },
        date: { type: Date, required: true },
        price: { type: Number, required: true, min: 0 },
        seatsAvailable: { type: Number, required: true, min: 0, default: 0 },
    },
    { timestamps: true },
);

eventSchema.index({ date: 1 });
eventSchema.index({ name: 1, venue: 1, category: 1 });

export const Event = model<IEvent>("Event", eventSchema) as Model<IEvent>;
