import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import app from "../src/app";
import { Event } from "../src/models/Event";

let mongod: MongoMemoryServer;
let eventCounter = 0;

const DAY = 24 * 60 * 60 * 1000;

beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
    // deleteMany keeps the unique indexes intact (dropDatabase would not).
    const collections = mongoose.connection.collections;
    for (const name of Object.keys(collections)) {
        await collections[name]!.deleteMany({});
    }
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
});

function auth(token: string) {
    return { Authorization: `Bearer ${token}` };
}

let emailCounter = 0;

async function register(role: "user" | "admin" = "user") {
    emailCounter += 1;
    const email = `${role}${emailCounter}@example.com`;
    const response = await request(app)
        .post("/api/auth/register")
        .send({ name: `${role} ${emailCounter}`, email, password: "password123", role });

    expect(response.status).toBe(201);
    return {
        token: response.body.token as string,
        user: response.body.user as { _id: string; email: string; role: string; password?: string },
        email,
    };
}

async function createEvent(token: string, overrides: Record<string, unknown> = {}) {
    eventCounter += 1;
    const body = {
        code: `EVT-${eventCounter}`,
        name: "Test Concert",
        venue: "Main Arena",
        category: "concert",
        date: new Date(Date.now() + DAY).toISOString(),
        price: 500,
        seatsAvailable: 100,
        ...overrides,
    };

    const response = await request(app).post("/api/events").set(auth(token)).send(body);
    expect(response.status).toBe(201);
    return response.body as {
        _id: string;
        code: string;
        name: string;
        venue: string;
        category: string;
        date: string;
        price: number;
        seatsAvailable: number;
    };
}

async function getSeats(token: string, eventId: string): Promise<number> {
    const response = await request(app).get("/api/events").set(auth(token));
    expect(response.status).toBe(200);
    const event = (response.body as Array<{ _id: string; seatsAvailable: number }>).find(
        (item) => item._id === eventId,
    );
    expect(event).toBeDefined();
    return event!.seatsAvailable;
}

describe("Authentication", () => {
    it("registers a user and never leaks the password", async () => {
        const { user } = await register();

        expect(user.email).toBe("user1@example.com");
        expect(user.role).toBe("user");
        expect(user.password).toBeUndefined();
    });

    it("rejects duplicate emails", async () => {
        const { email } = await register();

        const response = await request(app)
            .post("/api/auth/register")
            .send({ name: "Copy", email, password: "password123" });

        expect(response.status).toBe(409);
        expect(response.body.message).toMatch(/already exists/i);
    });

    it("validates registration input", async () => {
        const badEmail = await request(app)
            .post("/api/auth/register")
            .send({ name: "Bad", email: "not-an-email", password: "password123" });
        expect(badEmail.status).toBe(400);

        const shortPassword = await request(app)
            .post("/api/auth/register")
            .send({ name: "Bad", email: "bad@example.com", password: "123" });
        expect(shortPassword.status).toBe(400);

        const missingName = await request(app)
            .post("/api/auth/register")
            .send({ email: "missing@example.com", password: "password123" });
        expect(missingName.status).toBe(400);
    });

    it("logs in with valid credentials and rejects invalid ones", async () => {
        const { email } = await register();

        const good = await request(app)
            .post("/api/auth/login")
            .send({ email, password: "password123" });
        expect(good.status).toBe(200);
        expect(good.body.token).toEqual(expect.any(String));

        const wrongPassword = await request(app)
            .post("/api/auth/login")
            .send({ email, password: "wrong-password" });
        expect(wrongPassword.status).toBe(401);

        const unknownUser = await request(app)
            .post("/api/auth/login")
            .send({ email: "nobody@example.com", password: "password123" });
        expect(unknownUser.status).toBe(401);
    });

    it("returns the current user only with a valid token", async () => {
        const { token, user } = await register();

        const unauthorized = await request(app).get("/api/auth/me");
        expect(unauthorized.status).toBe(401);

        const authorized = await request(app).get("/api/auth/me").set(auth(token));
        expect(authorized.status).toBe(200);
        expect(authorized.body._id).toBe(user._id);
    });
});

describe("Events", () => {
    it("protects the event endpoints", async () => {
        const noToken = await request(app).get("/api/events");
        expect(noToken.status).toBe(401);

        const create = await request(app).post("/api/events").send({});
        expect(create.status).toBe(401);
    });

    it("lets only admins create events", async () => {
        const { token: userToken } = await register("user");
        const { token: adminToken } = await register("admin");

        const forbidden = await request(app).post("/api/events").set(auth(userToken)).send({
            code: "NOPE-1",
            name: "Nope",
            venue: "Nope",
            category: "concert",
            date: new Date(Date.now() + DAY).toISOString(),
            price: 10,
            seatsAvailable: 10,
        });
        expect(forbidden.status).toBe(403);

        const created = await createEvent(adminToken);
        expect(created.code).toMatch(/^EVT-/);
        expect(created.seatsAvailable).toBe(100);
    });

    it("rejects duplicate event codes, case-insensitively", async () => {
        const { token } = await register("admin");
        const event = await createEvent(token, { code: "UNIQUE-CODE" });

        const duplicate = await request(app)
            .post("/api/events")
            .set(auth(token))
            .send({
                code: "unique-code",
                name: "Duplicate",
                venue: "Somewhere",
                category: "sports",
                date: new Date(Date.now() + DAY).toISOString(),
                price: 100,
                seatsAvailable: 5,
            });

        expect(duplicate.status).toBe(409);
        expect(duplicate.body.message).toMatch(/already exists/i);
        expect(event.code).toBe("UNIQUE-CODE");
    });

    it("validates event fields", async () => {
        const { token } = await register("admin");

        const badDate = await request(app)
            .post("/api/events")
            .set(auth(token))
            .send({
                code: "BAD-DATE",
                name: "Bad",
                venue: "Bad",
                category: "concert",
                date: "not-a-date",
                price: 10,
                seatsAvailable: 10,
            });
        expect(badDate.status).toBe(400);

        const badPrice = await request(app)
            .post("/api/events")
            .set(auth(token))
            .send({
                code: "BAD-PRICE",
                name: "Bad",
                venue: "Bad",
                category: "concert",
                date: new Date(Date.now() + DAY).toISOString(),
                price: -1,
                seatsAvailable: 10,
            });
        expect(badPrice.status).toBe(400);
    });

    it("lists only upcoming events", async () => {
        const { token } = await register("admin");
        const upcoming = await createEvent(token);
        await createEvent(token, { date: new Date(Date.now() - DAY).toISOString(), code: "PAST-EVENT" });

        const response = await request(app).get("/api/events").set(auth(token));

        expect(response.status).toBe(200);
        expect(response.body).toHaveLength(1);
        expect(response.body[0]._id).toBe(upcoming._id);
    });

    it("searches by name, venue, category, date range and price range", async () => {
        const { token } = await register("admin");
        const cheap = await createEvent(token, {
            name: "Jazz Night",
            venue: "Blue Room",
            category: "concert",
            price: 100,
            date: new Date(Date.now() + 1 * DAY).toISOString(),
        });
        const pricey = await createEvent(token, {
            name: "Tech Summit",
            venue: "Convention Centre",
            category: "conference",
            price: 900,
            date: new Date(Date.now() + 10 * DAY).toISOString(),
        });

        const byName = await request(app).get("/api/events/search?name=jazz").set(auth(token));
        expect(byName.status).toBe(200);
        expect(byName.body.map((e: { _id: string }) => e._id)).toEqual([cheap._id]);

        const byVenue = await request(app)
            .get("/api/events/search?venue=convention")
            .set(auth(token));
        expect(byVenue.body.map((e: { _id: string }) => e._id)).toEqual([pricey._id]);

        const byCategory = await request(app)
            .get("/api/events/search?category=CONFERENCE")
            .set(auth(token));
        expect(byCategory.body.map((e: { _id: string }) => e._id)).toEqual([pricey._id]);

        const from = new Date(Date.now() + 5 * DAY).toISOString();
        const byDate = await request(app)
            .get(`/api/events/search?dateFrom=${encodeURIComponent(from)}`)
            .set(auth(token));
        expect(byDate.body.map((e: { _id: string }) => e._id)).toEqual([pricey._id]);

        const to = new Date(Date.now() + 5 * DAY).toISOString();
        const byDateTo = await request(app)
            .get(`/api/events/search?dateTo=${encodeURIComponent(to)}`)
            .set(auth(token));
        expect(byDateTo.body.map((e: { _id: string }) => e._id)).toEqual([cheap._id]);

        const byPrice = await request(app)
            .get("/api/events/search?maxPrice=500")
            .set(auth(token));
        expect(byPrice.body.map((e: { _id: string }) => e._id)).toEqual([cheap._id]);
    });

    it("updates an event, enforcing unique codes", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const first = await createEvent(adminToken, { code: "FIRST" });
        const second = await createEvent(adminToken, { code: "SECOND" });

        const forbidden = await request(app)
            .put(`/api/events/${second._id}`)
            .set(auth(userToken))
            .send({ name: "Hacked" });
        expect(forbidden.status).toBe(403);

        const updated = await request(app)
            .put(`/api/events/${second._id}`)
            .set(auth(adminToken))
            .send({ name: "Updated Name", price: 250 });
        expect(updated.status).toBe(200);
        expect(updated.body.name).toBe("Updated Name");
        expect(updated.body.price).toBe(250);

        const duplicate = await request(app)
            .put(`/api/events/${second._id}`)
            .set(auth(adminToken))
            .send({ code: first.code.toLowerCase() });
        expect(duplicate.status).toBe(409);

        const notFound = await request(app)
            .put(`/api/events/${new mongoose.Types.ObjectId().toString()}`)
            .set(auth(adminToken))
            .send({ name: "Missing" });
        expect(notFound.status).toBe(404);
    });

    it("deletes events (admin only)", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken);

        const forbidden = await request(app)
            .delete(`/api/events/${event._id}`)
            .set(auth(userToken));
        expect(forbidden.status).toBe(403);

        const deleted = await request(app)
            .delete(`/api/events/${event._id}`)
            .set(auth(adminToken));
        expect(deleted.status).toBe(200);

        const gone = await request(app)
            .delete(`/api/events/${event._id}`)
            .set(auth(adminToken));
        expect(gone.status).toBe(404);
    });
});

describe("Bookings", () => {
    it("books tickets, decreases seats and snapshots the total price", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, { price: 250, seatsAvailable: 10 });

        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(userToken))
            .send({ tickets: 3 });

        expect(response.status).toBe(201);
        expect(response.body.tickets).toBe(3);
        expect(response.body.totalPrice).toBe(750);
        expect(response.body.status).toBe("confirmed");
        expect(response.body.bookedAt).toEqual(expect.any(String));

        expect(await getSeats(userToken, event._id)).toBe(7);

        // Changing the event price must not alter the booking's snapshot.
        await request(app)
            .put(`/api/events/${event._id}`)
            .set(auth(adminToken))
            .send({ price: 999 });

        const mine = await request(app).get("/api/bookings/me").set(auth(userToken));
        expect(mine.status).toBe(200);
        expect(mine.body[0].totalPrice).toBe(750);
    });

    it("rejects invalid ticket counts without changing seats", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, { seatsAvailable: 10 });

        for (const tickets of [0, -1, 1.5, 11, "2", undefined]) {
            const response = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set(auth(userToken))
                .send(tickets === undefined ? {} : { tickets });
            expect(response.status).toBe(400);
        }

        expect(await getSeats(userToken, event._id)).toBe(10);
    });

    it("rejects bookings for events that have already taken place", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, {
            date: new Date(Date.now() - DAY).toISOString(),
            seatsAvailable: 10,
        });

        const response = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(userToken))
            .send({ tickets: 1 });

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/already taken place/i);
    });

    it("returns 404 when booking a missing event", async () => {
        const { token } = await register("user");

        const response = await request(app)
            .post(`/api/events/${new mongoose.Types.ObjectId().toString()}/book`)
            .set(auth(token))
            .send({ tickets: 1 });

        expect(response.status).toBe(404);
    });

    it("lets only admins add seats", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, { seatsAvailable: 10 });

        const forbidden = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set(auth(userToken))
            .send({ seats: 50 });
        expect(forbidden.status).toBe(403);

        const added = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set(auth(adminToken))
            .send({ seats: 50 });
        expect(added.status).toBe(200);
        expect(added.body.seatsAvailable).toBe(60);

        const invalid = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set(auth(adminToken))
            .send({ seats: 0 });
        expect(invalid.status).toBe(400);
    });

    it("shows each user only their own bookings", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userOne } = await register("user");
        const { token: userTwo } = await register("user");
        const event = await createEvent(adminToken);

        await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(userOne))
            .send({ tickets: 2 });

        const one = await request(app).get("/api/bookings/me").set(auth(userOne));
        expect(one.status).toBe(200);
        expect(one.body).toHaveLength(1);
        expect(one.body[0].event._id).toBe(event._id);

        const two = await request(app).get("/api/bookings/me").set(auth(userTwo));
        expect(two.status).toBe(200);
        expect(two.body).toHaveLength(0);
    });

    it("cancels a booking, restores seats and refuses a second cancel", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, { seatsAvailable: 10 });

        const booked = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(userToken))
            .send({ tickets: 4 });
        expect(booked.status).toBe(201);
        expect(await getSeats(userToken, event._id)).toBe(6);

        const cancelled = await request(app)
            .post(`/api/bookings/${booked.body._id}/cancel`)
            .set(auth(userToken));
        expect(cancelled.status).toBe(200);
        expect(cancelled.body.status).toBe("cancelled");
        expect(await getSeats(userToken, event._id)).toBe(10);

        const again = await request(app)
            .post(`/api/bookings/${booked.body._id}/cancel`)
            .set(auth(userToken));
        expect(again.status).toBe(400);
        expect(await getSeats(userToken, event._id)).toBe(10);
    });

    it("forbids cancelling someone else's booking", async () => {
        const { token: adminToken } = await register("admin");
        const { token: owner } = await register("user");
        const { token: other } = await register("user");
        const event = await createEvent(adminToken);

        const booked = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(owner))
            .send({ tickets: 1 });

        const response = await request(app)
            .post(`/api/bookings/${booked.body._id}/cancel`)
            .set(auth(other));

        expect(response.status).toBe(403);
        expect(await getSeats(owner, event._id)).toBe(99);
    });

    it("does not allow cancelling once the event has started", async () => {
        const { token: adminToken } = await register("admin");
        const { token: userToken } = await register("user");
        const event = await createEvent(adminToken, { seatsAvailable: 5 });

        const booked = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set(auth(userToken))
            .send({ tickets: 2 });

        await Event.findByIdAndUpdate(event._id, { date: new Date(Date.now() - DAY) });

        const response = await request(app)
            .post(`/api/bookings/${booked.body._id}/cancel`)
            .set(auth(userToken));

        expect(response.status).toBe(400);
        expect(response.body.message).toMatch(/after the event has started/i);
    });
});
