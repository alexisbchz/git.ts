import { stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { UsageError } from "./errors";

export async function findGitDir(start: string = process.cwd()): Promise<string> {
  let current = resolve(start);

  while (true) {
    const candidate = join(current, ".git");

    try {
      const info = await stat(candidate);
      if (info.isDirectory()) {
        return candidate;
      }
    } catch (error: unknown) {
      if (!(error instanceof Error) || !("code" in error) || error.code !== "ENOENT") {
        throw error;
      }
    }

    const parent = dirname(current);
    if (parent === current) {
      throw new UsageError("not a git repository");
    }

    current = parent;
  }
}
