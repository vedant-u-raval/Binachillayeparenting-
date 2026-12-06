import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "private-files");

/** Resolves a file name from products.ts inside private-files/, refusing anything that escapes it. */
export function privateFilePath(fileName: string) {
  const resolved = path.join(ROOT, path.basename(fileName));
  return resolved.startsWith(ROOT + path.sep) ? resolved : null;
}

export function hasPrivateFile(fileName: string) {
  const resolved = privateFilePath(fileName);
  return resolved !== null && existsSync(resolved);
}
