import path from 'node:path';

export function projectRoot(): string {
  return path.resolve(process.env.PROJECT_ROOT ?? process.cwd());
}

/** Resolve a user-supplied path and guarantee it stays inside the project root. */
export function resolveInsideRoot(target: string, root: string = projectRoot()): string {
  const resolved = path.resolve(root, target);
  const rel = path.relative(root, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Path "${target}" resolves outside the project root`);
  }
  return resolved;
}