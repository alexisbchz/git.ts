# git.ts

A small Git implementation written in TypeScript and run with Bun.

## Requirements

- Bun
- TypeScript

## Usage

Run the CLI directly:

```sh
bun run src/main.ts help
```

Create a repository:

```sh
bun run src/main.ts init my-repo
```

Create a bare repository:

```sh
bun run src/main.ts init --bare my-repo.git
```

## Install locally

Link the package from the project root:

```sh
bun link
```

Then run it as a local CLI:

```sh
git.ts help
git.ts init my-repo
```

## Commands

```txt
usage: git.ts <command> [options]

commands:
  init     Create an empty Git repository
  help     Show this help message
```

## Development

Install dependencies:

```sh
bun install
```

Type-check:

```sh
bunx tsc --noEmit
```
