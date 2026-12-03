import { test, expect } from '../../src/fixtures/test';
import { contractErrors } from '../../src/api/contract';
import { bookingSchema } from '../../src/api/schemas';

// Proves the contract check itself can fail, on local data with no network.
// Without these, a schema that accepts anything would pass every contract test.
const valid = {
  firstname: 'Showcase',
  lastname: 'Tester',
  totalprice: 150,
  depositpaid: true,
  bookingdates: { checkin: '2027-01-10', checkout: '2027-01-14' },
  additionalneeds: 'Breakfast',
};

test.describe('Contract check gate', () => {
  test('a body that matches the schema has no contract errors', () => {
    expect(contractErrors(bookingSchema, valid)).toEqual([]);
  });

  test('a missing required field is a contract error', () => {
    const { totalprice: _dropped, ...body } = valid;
    expect(contractErrors(bookingSchema, body)).toEqual([
      { path: '(root)', problem: "must have required property 'totalprice'" },
    ]);
  });

  test('a field of the wrong type is a contract error', () => {
    expect(contractErrors(bookingSchema, { ...valid, totalprice: '150' })).toEqual([
      { path: '/totalprice', problem: 'must be number' },
    ]);
  });

  test('an unexpected field is a contract error', () => {
    expect(contractErrors(bookingSchema, { ...valid, discount: 10 })).toEqual([
      { path: '(root)', problem: 'unexpected field "discount"' },
    ]);
  });

  test('a date not in YYYY-MM-DD form is a contract error', () => {
    const body = { ...valid, bookingdates: { ...valid.bookingdates, checkin: '10/01/2027' } };
    expect(contractErrors(bookingSchema, body)).toEqual([
      { path: '/bookingdates/checkin', problem: 'must match pattern "^\\d{4}-\\d{2}-\\d{2}$"' },
    ]);
  });

  test('every drifted field is reported in one run', () => {
    const { lastname: _dropped, ...body } = { ...valid, depositpaid: 'yes' };
    expect(contractErrors(bookingSchema, body)).toHaveLength(2);
  });
});
