import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { deflateSync, inflateSync } from "node:zlib";
import { UsageError } from "./errors";

export type GitObjectType = "blob" | "tree" | "commit" | "tag";

export type GitObject = {
  type: GitObjectType;
  content: Buffer;
};

const HASH_PATTERN = /^[0-9a-f]{40}$/;

export function hashObject(type: GitObjectType, content: Buffer): string {
  const store = serialize(type, content);
  return createHash("sha1").update(store).digest("hex");
}

export async function writeObject(
  gitDir: string,
  type: GitObjectType,
  content: Buffer,
): Promise<string> {
  const hash = hashObject(type, content);
  const compressed = deflateSync(serialize(type, content));

  const dir = join(gitDir, "objects", hash.slice(0, 2));
  const path = join(dir, hash.slice(2));

  await mkdir(dir, { recursive: true });
  await writeFile(path, compressed);

  return hash;
}

export async function readObject(gitDir: string, hash: string): Promise<GitObject> {
  if (!HASH_PATTERN.test(hash)) {
    throw new UsageError(`not a valid object name: ${hash}`);
  }

  const path = join(gitDir, "objects", hash.slice(0, 2), hash.slice(2));

  let compressed: Buffer;
  try {
    compressed = await readFile(path);
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      throw new UsageError(`object not found: ${hash}`);
    }
    throw error;
  }

  const raw = inflateSync(compressed);
  const headerEnd = raw.indexOf(0);
  if (headerEnd === -1) {
    throw new Error(`malformed object: ${hash}`);
  }

  const header = raw.subarray(0, headerEnd).toString("utf8");
  const match = header.match(/^(blob|tree|commit|tag) (\d+)$/);
  if (!match) {
    throw new Error(`malformed object header for ${hash}: ${header}`);
  }

  const type = match[1] as GitObjectType;
  const size = Number(match[2]);
  const content = raw.subarray(headerEnd + 1);

  if (content.length !== size) {
    throw new Error(
      `size mismatch for ${hash}: header ${size}, actual ${content.length}`,
    );
  }

  return { type, content };
}

function serialize(type: GitObjectType, content: Buffer): Buffer {
  const header = Buffer.from(`${type} ${content.length}\0`);
  return Buffer.concat([header, content]);
}
