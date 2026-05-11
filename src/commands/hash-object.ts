import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import type { Command, CommandContext } from "../main";
import { UsageError } from "../errors";
import { parseCommandArgs } from "../utils/parse";
import { findGitDir } from "../repository";
import { hashObject, writeObject, type GitObjectType } from "../objects";

const VALID_TYPES = new Set<GitObjectType>(["blob", "tree", "commit", "tag"]);

export class HashObjectCommand implements Command {
  readonly description =
    "Compute object ID and optionally write to the object database";

  async run({ args }: CommandContext): Promise<void> {
    const { values, positionals } = parseCommandArgs(() =>
      parseArgs({
        args,
        options: {
          write: { type: "boolean", short: "w", default: false },
          stdin: { type: "boolean", default: false },
          type: { type: "string", short: "t", default: "blob" },
        },
        strict: true,
        allowPositionals: true,
      }),
    );

    if (!VALID_TYPES.has(values.type as GitObjectType)) {
      throw new UsageError(`invalid object type: ${values.type}`);
    }
    const type = values.type as GitObjectType;

    const inputs: Buffer[] = [];
    if (values.stdin) {
      inputs.push(await readStdin());
    }
    for (const path of positionals) {
      inputs.push(await readFile(path));
    }

    if (inputs.length === 0) {
      throw new UsageError("hash-object expects a file or --stdin");
    }

    const gitDir = values.write ? await findGitDir() : null;

    for (const content of inputs) {
      const hash = gitDir
        ? await writeObject(gitDir, type, content)
        : hashObject(type, content);
      console.log(hash);
    }
  }
}

async function readStdin(): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}
