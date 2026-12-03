import type { JSONSchemaType } from 'ajv';
import type { Booking, BookingDates, CreatedBooking } from './BookingClient';

/**
 * Response contracts for the Restful-Booker API, written by hand from its public
 * API docs (https://restful-booker.herokuapp.com/apidoc/index.html). Restful-Booker
 * publishes no OpenAPI file, so these JSON Schemas are the contract (ADR 0007).
 *
 * Typed with JSONSchemaType, so a schema that drifts from the TypeScript interfaces
 * in BookingClient.ts fails `npm run typecheck`, not just a test run.
 *
 * Strict by design: additionalProperties is false everywhere, so a new, renamed or
 * missing field is reported as contract drift.
 */

const ISO_DATE = '^\\d{4}-\\d{2}-\\d{2}$';

const bookingDates: JSONSchemaType<BookingDates> = {
  type: 'object',
  properties: {
    checkin: { type: 'string', pattern: ISO_DATE },
    checkout: { type: 'string', pattern: ISO_DATE },
  },
  required: ['checkin', 'checkout'],
  additionalProperties: false,
};

export const bookingSchema: JSONSchemaType<Booking> = {
  type: 'object',
  properties: {
    firstname: { type: 'string' },
    lastname: { type: 'string' },
    totalprice: { type: 'number' },
    depositpaid: { type: 'boolean' },
    bookingdates: bookingDates,
    additionalneeds: { type: 'string', nullable: true },
  },
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  additionalProperties: false,
};

export const createdBookingSchema: JSONSchemaType<CreatedBooking> = {
  type: 'object',
  properties: {
    bookingid: { type: 'integer', minimum: 1 },
    booking: bookingSchema,
  },
  required: ['bookingid', 'booking'],
  additionalProperties: false,
};

export const bookingIdListSchema: JSONSchemaType<{ bookingid: number }[]> = {
  type: 'array',
  items: {
    type: 'object',
    properties: { bookingid: { type: 'integer', minimum: 1 } },
    required: ['bookingid'],
    additionalProperties: false,
  },
};

export const authTokenSchema: JSONSchemaType<{ token: string }> = {
  type: 'object',
  properties: { token: { type: 'string', minLength: 1 } },
  required: ['token'],
  additionalProperties: false,
};
