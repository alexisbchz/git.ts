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

Hash a file and write the object:

```sh
bun run src/main.ts hash-object -w hello.txt
```

Read an object back:

```sh
bun run src/main.ts cat-file -p <hash>
bun run src/main.ts cat-file -t <hash>
bun run src/main.ts cat-file -s <hash>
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
  init         Create an empty Git repository
  hash-object  Compute object ID and optionally write to the object database
  cat-file     Provide content or type/size of a repository object
  help         Show this help message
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
