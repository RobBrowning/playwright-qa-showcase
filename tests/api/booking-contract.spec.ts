import { test, expect } from '../../src/fixtures/test';
import { buildBooking } from '../../src/api/BookingClient';
import { contractErrors } from '../../src/api/contract';
import {
  authTokenSchema,
  bookingIdListSchema,
  bookingSchema,
  createdBookingSchema,
} from '../../src/api/schemas';

// Replaces the manual check: after a Restful-Booker change, compare each
// response's fields and types against the API docs by eye. Shape only: values are
// covered by booking.spec.ts (ADR 0007).
test.describe('Booking API contract', () => {
  test('create booking response matches the contract @smoke', async ({ bookings }) => {
    // create() asserts the 200 and returns the response body unchanged.
    const created = await bookings.create(buildBooking());
    expect(contractErrors(createdBookingSchema, created)).toEqual([]);
  });

  test('get booking response matches the contract', async ({ bookings }) => {
    const { bookingid } = await bookings.create(buildBooking());
    const res = await bookings.get(bookingid);
    expect(res.status()).toBe(200);
    expect(contractErrors(bookingSchema, await res.json())).toEqual([]);
  });

  test('get booking without additional needs matches the contract', async ({ bookings }) => {
    const { additionalneeds: _omitted, ...withoutNeeds } = buildBooking();
    const { bookingid } = await bookings.create(withoutNeeds);
    const res = await bookings.get(bookingid);
    expect(res.status()).toBe(200);
    expect(contractErrors(bookingSchema, await res.json())).toEqual([]);
  });

  test('booking list response matches the contract', async ({ bookings }) => {
    const payload = buildBooking();
    await bookings.create(payload);
    const res = await bookings.list({ firstname: payload.firstname, lastname: payload.lastname });
    expect(res.ok()).toBeTruthy();
    const body = await res.json();
    expect(Array.isArray(body) && body.length > 0, 'list should hold the new booking').toBe(true);
    expect(contractErrors(bookingIdListSchema, body)).toEqual([]);
  });

  test('auth response matches the contract', async ({ bookings }) => {
    const res = await bookings.authResponse();
    expect(res.ok()).toBeTruthy();
    expect(contractErrors(authTokenSchema, await res.json())).toEqual([]);
  });
});
