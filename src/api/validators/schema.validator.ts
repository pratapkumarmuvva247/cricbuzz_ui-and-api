import Ajv, { ValidateFunction } from 'ajv';
import matchHeaderSchema from '../schemas/matchHeader.schema.json';
import scorecardSchema from '../schemas/scorecard.schema.json';
import commentarySchema from '../schemas/commentary.schema.json';
import quickAccessSchema from '../schemas/quickAccess.schema.json';

export type SchemaName = 'matchHeader' | 'scorecard' | 'commentary' | 'quickAccess';

const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addSchema([matchHeaderSchema, scorecardSchema, commentarySchema, quickAccessSchema]);

/** Validates a payload against a registered schema and returns readable errors (empty = valid). */
export function validateSchema(name: SchemaName, payload: unknown): string[] {
  const validate = ajv.getSchema(name) as ValidateFunction | undefined;
  if (!validate) throw new Error(`Schema "${name}" is not registered`);
  if (validate(payload)) return [];
  return (validate.errors ?? []).map((e) => `${e.instancePath || '(root)'} ${e.message}`);
}
