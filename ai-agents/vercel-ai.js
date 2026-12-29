import { TOOL_SPECS } from './tools.js';

/**
 * Pass tool and jsonSchema from your app's optional `ai` package.
 * The second argument supplies mcaFetch options for every tool call.
 */
export function toVercelTools({ tool, jsonSchema }, opts = {}) {
  return Object.fromEntries(
    TOOL_SPECS.map(({ name, description, parameters, run }) => [
      name,
      tool({
        description,
        inputSchema: jsonSchema(parameters),
        execute: (args) => run(args, opts),
      }),
    ]),
  );
}
