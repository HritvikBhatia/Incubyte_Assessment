import { Router } from "express";
import mongoose from "mongoose";
import type { QueryFilter } from "mongoose";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { Booking } from "../models/Booking.js";
import { Event, type IEvent } from "../models/Event.js";
import { HttpError, isDuplicateKeyError } from "../utils/errors.js";
import {
    asDate,
    asInteger,
    asNumber,
    asString,
    escapeRegex,
    queryString,
} from "../utils/validate.js";
import { addSeats, bookEvent } from "./bookings.js";

const router = Router();

// Every event endpoint requires a logged-in user.
router.use(authenticate);

/** GET /api/events/search — filter upcoming events. */
router.get("/search", async (req, res) => {
    const now = new Date();
    const dateFilter: Record<string, Date> = { $gt: now };
    const filter: QueryFilter<IEvent> = {};

    const name = queryString(req.query.name) ?? queryString(req.query.q);
    if (name) {
        filter.name = new RegExp(escapeRegex(name), "i");
    }

    const venue = queryString(req.query.venue);
    if (venue) {
        filter.venue = new RegExp(escapeRegex(venue), "i");
    }

    const category = queryString(req.query.category);
    if (category) {
        filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    }

    const dateFrom = queryString(req.query.dateFrom) ?? queryString(req.query.from) ?? queryString(req.query.startDate);
    if (dateFrom) {
        const from = asDate(dateFrom, "dateFrom");
        if (from.getTime() > now.getTime()) {
            dateFilter.$gte = from;
        }
    }

    const dateTo = queryString(req.query.dateTo) ?? queryString(req.query.to) ?? queryString(req.query.endDate);
    if (dateTo) {
        dateFilter.$lte = asDate(dateTo, "dateTo");
    }

    filter.date = dateFilter;

    const priceFilter: Record<string, number> = {};
    const minPrice = queryString(req.query.minPrice) ?? queryString(req.query.min);
    if (minPrice) {
        priceFilter.$gte = asNumber(Number(minPrice), "minPrice", 0);
    }
    const maxPrice = queryString(req.query.maxPrice) ?? queryString(req.query.max);
    if (maxPrice) {
        priceFilter.$lte = asNumber(Number(maxPrice), "maxPrice", 0);
    }
    if (Object.keys(priceFilter).length > 0) {
        filter.price = priceFilter;
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
});

/** GET /api/events — list all upcoming events. */
router.get("/", async (_req, res) => {
    const events = await Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
    res.json(events);
});

/** POST /api/events — create an event (admin only). */
router.post("/", requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const code = asString(body.code, "code").toUpperCase();
    const name = asString(body.name, "name");
    const venue = asString(body.venue, "venue");
    const category = asString(body.category, "category");
    const date = asDate(body.date, "date");
    const price = asNumber(body.price, "price", 0);
    const seatsAvailable = asInteger(body.seatsAvailable, "seatsAvailable", 0);

    const existing = await Event.findOne({ code });
    if (existing) {
        throw new HttpError(409, `An event with code '${code}' already exists`);
    }

    let event;
    try {
        event = await Event.create({
            code,
            name,
            venue,
            category,
            date,
            price,
            seatsAvailable,
        });
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new HttpError(409, `An event with code '${code}' already exists`);
        }
        throw error;
    }

    res.status(201).json(event);
});

/** PUT /api/events/:id — update an event (admin only). */
router.put("/:id", requireAdmin, async (req, res) => {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(404, "Event not found");
    }

    const event = await Event.findById(id);
    if (!event) {
        throw new HttpError(404, "Event not found");
    }

    const body = req.body ?? {};

    if (body.code !== undefined) {
        const code = asString(body.code, "code").toUpperCase();
        const duplicate = await Event.findOne({ code, _id: { $ne: event._id } });
        if (duplicate) {
            throw new HttpError(409, `An event with code '${code}' already exists`);
        }
        event.code = code;
    }
    if (body.name !== undefined) {
        event.name = asString(body.name, "name");
    }
    if (body.venue !== undefined) {
        event.venue = asString(body.venue, "venue");
    }
    if (body.category !== undefined) {
        event.category = asString(body.category, "category");
    }
    if (body.date !== undefined) {
        event.date = asDate(body.date, "date");
    }
    if (body.price !== undefined) {
        event.price = asNumber(body.price, "price", 0);
    }
    if (body.seatsAvailable !== undefined) {
        event.seatsAvailable = asInteger(body.seatsAvailable, "seatsAvailable", 0);
    }

    try {
        await event.save();
    } catch (error) {
        if (isDuplicateKeyError(error)) {
            throw new HttpError(409, `An event with code '${event.code}' already exists`);
        }
        throw error;
    }

    res.json(event);
});

/** DELETE /api/events/:id — delete an event and its bookings (admin only). */
router.delete("/:id", requireAdmin, async (req, res) => {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
        throw new HttpError(404, "Event not found");
    }

    const event = await Event.findByIdAndDelete(id);
    if (!event) {
        throw new HttpError(404, "Event not found");
    }

    await Booking.deleteMany({ event: event._id });

    res.json({ message: "Event deleted", id: event.id });
});

// Booking-related endpoints live under an event, per the API spec.
router.post("/:id/book", bookEvent);
router.post("/:id/add-seats", requireAdmin, addSeats);

export default router;
