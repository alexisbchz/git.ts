#!/usr/bin/env bun
import { CatFileCommand } from "./commands/cat-file";
import { HashObjectCommand } from "./commands/hash-object";
import { InitCommand } from "./commands/init";
import { UsageError } from "./errors";

export type CommandContext = {
  args: string[];
};

export interface Command {
  readonly description: string;
  run(context: CommandContext): Promise<void> | void;
}

type CommandConstructor = {
  new (commands: CommandRegistry): Command;
  readonly name: string;
};

class Application {
  constructor(private readonly registry: CommandRegistry) {}

  async run(argv: string[]): Promise<void> {
    const [, , ...args] = argv;
    const [commandName, ...commandArgs] = args;

    if (!commandName || commandName === "-h" || commandName === "--help") {
      this.registry.get("help").run({ args: [] });
      return;
    }

    const command = this.registry.find(commandName);
    if (!command) {
      throw new UsageError(`unknown command: ${commandName}`);
    }

    await command.run({ args: commandArgs });
  }
}

class CommandRegistry {
  private readonly commands = new Map<string, Command>();

  register(...commandTypes: CommandConstructor[]): this {
    for (const commandType of commandTypes) {
      this.commands.set(commandName(commandType), new commandType(this));
    }

    return this;
  }

  find(name: string): Command | undefined {
    return this.commands.get(name);
  }

  get(name: string): Command {
    const command = this.find(name);

    if (!command) {
      throw new Error(`missing command: ${name}`);
    }

    return command;
  }

  entries(): IterableIterator<[string, Command]> {
    return this.commands.entries();
  }
}

function commandName(commandType: CommandConstructor): string {
  return commandType.name
    .replace(/Command$/, "")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .toLowerCase();
}

class HelpCommand implements Command {
  readonly description = "Show this help message";

  constructor(private readonly commands: CommandRegistry) {}

  run(_context: CommandContext): void {
    console.log("usage: git.ts <command> [options]");
    console.log("");
    console.log("commands:");

    for (const [name, command] of this.commands.entries()) {
      console.log(`  ${name.padEnd(8)} ${command.description}`);
    }
  }
}

const registry = new CommandRegistry();
registry.register(InitCommand, HashObjectCommand, CatFileCommand, HelpCommand);

const app = new Application(registry);

try {
  await app.run(Bun.argv);
} catch (error: unknown) {
  if (!(error instanceof UsageError)) {
    throw error;
  }

  console.error(`error: ${error.message}`);
  console.error("run `git.ts help` for usage");
  process.exit(2);
}
