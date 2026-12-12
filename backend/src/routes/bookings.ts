import { Router, type Request, type Response } from "express";
import mongoose from "mongoose";
import { authenticate } from "../middleware/auth.js";
import { Booking } from "../models/Booking.js";
import { Event } from "../models/Event.js";
import { HttpError } from "../utils/errors.js";
import { asInteger } from "../utils/validate.js";

function roundPrice(value: number): number {
    return Math.round(value * 100) / 100;
}

function eventIdOr404(id: string): string {
    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(404, "Event not found");
    }
    return id;
}

/** POST /api/events/:id/book — book tickets for an event. */
export async function bookEvent(req: Request, res: Response): Promise<void> {
    const eventId = eventIdOr404(String(req.params.id));
    const tickets = asInteger(req.body?.tickets, "tickets", 1);
    const now = new Date();

    // Atomically reserve seats so concurrent requests cannot oversell.
    const event = await Event.findOneAndUpdate(
        {
            _id: eventId,
            date: { $gt: now },
            seatsAvailable: { $gte: tickets },
        },
        { $inc: { seatsAvailable: -tickets } },
        { returnDocument: "after" },
    );

    if (!event) {
        const existing = await Event.findById(eventId);
        if (!existing) {
            throw new HttpError(404, "Event not found");
        }
        if (existing.date.getTime() <= now.getTime()) {
            throw new HttpError(400, "This event has already taken place");
        }
        throw new HttpError(
            400,
            `Not enough seats available. Only ${existing.seatsAvailable} seat(s) left`,
        );
    }

    let booking;
    try {
        booking = await Booking.create({
            user: req.user!.id,
            event: event._id,
            tickets,
            totalPrice: roundPrice(event.price * tickets),
            bookedAt: now,
            status: "confirmed",
        });
    } catch (error) {
        // Give the seats back if the booking record could not be stored.
        await Event.updateOne({ _id: event._id }, { $inc: { seatsAvailable: tickets } });
        throw error;
    }

    res.status(201).json(booking);
}

/** POST /api/events/:id/add-seats — add seats to an event (admin only). */
export async function addSeats(req: Request, res: Response): Promise<void> {
    const eventId = eventIdOr404(String(req.params.id));
    const seats = asInteger(req.body?.seats, "seats", 1);

    const event = await Event.findByIdAndUpdate(
        eventId,
        { $inc: { seatsAvailable: seats } },
        { returnDocument: "after", runValidators: true },
    );

    if (!event) {
        throw new HttpError(404, "Event not found");
    }

    res.json(event);
}

const router = Router();

router.get("/me", authenticate, async (req, res) => {
    const bookings = await Booking.find({ user: req.user!.id })
        .populate("event")
        .sort({ bookedAt: -1 });
    res.json(bookings);
});

router.post("/:id/cancel", authenticate, async (req, res) => {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(404, "Booking not found");
    }

    const booking = await Booking.findById(id);
    if (!booking) {
        throw new HttpError(404, "Booking not found");
    }

    if (booking.user.toString() !== req.user!.id) {
        throw new HttpError(403, "You can only cancel your own bookings");
    }

    if (booking.status === "cancelled") {
        throw new HttpError(400, "This booking has already been cancelled");
    }

    const event = await Event.findById(booking.event);
    if (!event) {
        throw new HttpError(404, "Event not found");
    }

    if (event.date.getTime() <= Date.now()) {
        throw new HttpError(400, "Cannot cancel a booking after the event has started");
    }

    // Guard against a double-cancel race: only one request can flip the status.
    const cancelled = await Booking.findOneAndUpdate(
        { _id: booking._id, status: "confirmed" },
        { $set: { status: "cancelled" } },
        { returnDocument: "after" },
    );

    if (!cancelled) {
        throw new HttpError(400, "This booking has already been cancelled");
    }

    await Event.updateOne({ _id: booking.event }, { $inc: { seatsAvailable: booking.tickets } });

    res.json(cancelled);
});

export default router;
