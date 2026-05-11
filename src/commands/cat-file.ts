import { parseArgs } from "node:util";
import type { Command, CommandContext } from "../main";
import { UsageError } from "../errors";
import { parseCommandArgs } from "../utils/parse";
import { findGitDir } from "../repository";
import { readObject } from "../objects";

export class CatFileCommand implements Command {
  readonly description = "Provide content or type/size of a repository object";

  async run({ args }: CommandContext): Promise<void> {
    const { values, positionals } = parseCommandArgs(() =>
      parseArgs({
        args,
        options: {
          pretty: { type: "boolean", short: "p", default: false },
          type: { type: "boolean", short: "t", default: false },
          size: { type: "boolean", short: "s", default: false },
        },
        strict: true,
        allowPositionals: true,
      }),
    );

    const modes = [values.pretty, values.type, values.size].filter(Boolean);
    if (modes.length !== 1) {
      throw new UsageError("cat-file requires exactly one of -p, -t, -s");
    }
    if (positionals.length !== 1) {
      throw new UsageError("cat-file expects one object hash");
    }

    const hash = positionals[0]!;
    const gitDir = await findGitDir();
    const object = await readObject(gitDir, hash);

    if (values.type) {
      console.log(object.type);
    } else if (values.size) {
      console.log(object.content.length);
    } else {
      process.stdout.write(object.content);
    }
  }
}
