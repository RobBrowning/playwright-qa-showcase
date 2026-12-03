# ADR 0007: Contract tests on API responses

- **Status:** Accepted
- **Date:** 2026-12-03

## Context

The API suite (`tests/api/booking.spec.ts`) checks values: what goes in comes back out. It does not check shape. A new, renamed or missing field, or a field that changes type, would only be caught if a value assertion happened to touch it. The README roadmap has "Contract-style schema validation on API responses" as an open item.

Restful-Booker publishes API docs but no OpenAPI file, so there is no machine-readable contract to test against.

## Decision

- Write the contract by hand as JSON Schemas in `src/api/schemas.ts`, from the Restful-Booker API docs. JSON Schema is the format OpenAPI uses for its models, so the same approach carries over to an API that does publish one.
- Validate with Ajv 8.20.0, pinned, in strict mode with `allErrors`, so one run reports every drifted field.
- Type each schema with Ajv's `JSONSchemaType<T>` against the interfaces in `BookingClient.ts`, so the schemas and the TypeScript types cannot drift apart without `npm run typecheck` failing.
- Strict contracts: `additionalProperties: false` on every object. A new field from the API counts as drift and turns the run red, to be triaged like any third-party change.
- `src/api/contract.ts` returns mismatches as plain data. The spec asserts the list is empty, so the business assertion stays in the spec (ADR 0002), as with the accessibility gate (ADR 0005).
- Contract tests live in `tests/api/booking-contract.spec.ts` and check shape only. Values stay in `booking.spec.ts`.
- `tests/api/contract-gate.spec.ts` proves the check itself can fail (missing field, wrong type, unexpected field, bad date, several errors at once) on local data with no network.

## Consequences

- Shape drift is caught on the weekday scheduled run, with the field path in the failure message.
- Strict schemas can go red when Restful-Booker adds a field. That is the point: record it in the schema in a PR, never loosen `additionalProperties` to get green.
- The schemas are a second copy of the API docs and must be kept in step with them by hand. An API with an OpenAPI file should generate or load its schemas from that instead.
- The Cypress twin has no contract tests yet (recorded in `docs/test-strategy.md`).
