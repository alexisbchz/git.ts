import { UsageError } from "../errors";

export function parseCommandArgs<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      "code" in error &&
      String(error.code).startsWith("ERR_PARSE_ARGS")
    ) {
      throw new UsageError(error.message);
    }

    throw error;
  }
}
