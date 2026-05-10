import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { parseArgs } from "node:util";
import type { Command, CommandContext } from "../main";
import { UsageError } from "../errors";
import { parseCommandArgs } from "../utils/parse";

export class InitCommand implements Command {
  readonly description = "Create an empty Git repository";

  async run({ args }: CommandContext): Promise<void> {
    const { values, positionals } = parseCommandArgs(() =>
      parseArgs({
        args,
        options: {
          bare: {
            type: "boolean",
            default: false,
          },
        },
        strict: true,
        allowPositionals: true,
      }),
    );

    if (positionals.length > 1) {
      throw new UsageError("init accepts at most one directory");
    }

    const target = positionals[0] ?? ".";
    const repositoryPath = values.bare ? target : join(target, ".git");

    await this.initialize(repositoryPath);

    console.log(`Initialized empty Git repository in ${repositoryPath}`);
  }

  private async initialize(repositoryPath: string): Promise<void> {
    await mkdir(join(repositoryPath, "objects", "info"), { recursive: true });
    await mkdir(join(repositoryPath, "objects", "pack"), { recursive: true });
    await mkdir(join(repositoryPath, "refs", "heads"), { recursive: true });
    await mkdir(join(repositoryPath, "refs", "tags"), { recursive: true });

    try {
      await writeFile(join(repositoryPath, "HEAD"), "ref: refs/heads/main\n", {
        flag: "wx",
      });
    } catch (error: unknown) {
      if (error instanceof Error && "code" in error && error.code === "EEXIST") {
        return;
      }

      throw error;
    }
  }
}
