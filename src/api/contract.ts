import Ajv, { type ErrorObject, type Schema } from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: true });

export type ContractError = { path: string; problem: string };

/**
 * Checks a response body against a JSON Schema and returns every mismatch as
 * plain data. The spec asserts the list is empty, so the business assertion stays
 * in the spec (ADR 0002), the same pattern as the accessibility gate.
 *
 * allErrors is on, so one run reports every drifted field, not just the first.
 */
export function contractErrors(schema: Schema, body: unknown): ContractError[] {
  const validate = ajv.compile(schema);
  if (validate(body)) return [];
  return (validate.errors ?? []).map(toContractError);
}

function toContractError(e: ErrorObject): ContractError {
  const path = e.instancePath || '(root)';
  if (e.keyword === 'additionalProperties') {
    return { path, problem: `unexpected field "${String(e.params.additionalProperty)}"` };
  }
  return { path, problem: e.message ?? e.keyword };
}
