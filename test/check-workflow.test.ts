import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// check.yml's signature check compares the pins with the commit's first parent, the base a pull request merges into or
// main before the queue's commit. It needs yq and cosign, which the toolchain does not hold, so the test reads the step.
const check = readFileSync(new URL('../.github/workflows/check.yml', import.meta.url), 'utf-8');
// The step, to the next step of its job.
const step =
  /^ {6}- name: Check the image it moves to was signed by build\.yml on main\n([\s\S]*?)(?=^ {6}- )/m.exec(
    check,
  )?.[1] ?? '';

describe('the signature check on a pin that moves', () => {
  it('is found, whole', () => {
    expect(step).toContain('echo "$ref: signed by $identity, with its SBOM attested"');
  });

  it('reads the pins before from the commit’s first parent', () => {
    expect(step).toContain('base=$(git show "HEAD^1:$FILE")');
    expect(step).toContain('before=$(yq "$pins" <<< "$base")');
  });

  it('fails a pin that names no digest, before anything is verified', () => {
    expect(step).toMatch(
      /for ref in \$moved; do\n *\[\[ "\$ref" != \*@ \]\] \|\| \{ echo "::error file=\$FILE::\$ref names no digest"; exit 1; \}\n *if ! retry cosign verify /,
    );
  });
});

// check.yml installs development dependencies and builds with them, so it runs where a change is judged, a pull request
// and the merge queue's commit, and never on main's own ref: the queue ran the same checks on the same tree, and main's
// caches are the signed build's to read. The image's layers are cached under two scopes, one for each workflow.
describe('where the checks run, and what they cache', () => {
  const workflows = new URL('../.github/workflows/', import.meta.url);
  const all = readdirSync(workflows).map((file) => [file, readFileSync(new URL(file, workflows), 'utf-8')] as const);
  const build = all.find(([file]) => file === 'build.yml')?.[1] ?? '';
  // A workflow's lines that name the Actions cache as BuildKit's, without their comments.
  const caching = (text: string) =>
    text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => !line.startsWith('#') && line.includes('type=gha'));

  it('runs on a pull request and the merge queue alone, never on a push', () => {
    const triggers = /^on:\n((?: {2}.*\n)+)/m.exec(check)?.[1] ?? '';
    expect(triggers).toBe('  pull_request:\n  merge_group:\n    types: [checks_requested]\n');
    expect(check).not.toMatch(/^ {2}(push|schedule|workflow_dispatch|workflow_run|pull_request_target):/m);
  });

  it('gives the signed build a cache scope it alone writes', () => {
    expect(caching(build)).toEqual(['cache-from: type=gha,scope=build', 'cache-to: type=gha,mode=max,scope=build']);
    for (const [file, text] of all)
      if (file !== 'build.yml')
        expect(
          caching(text).filter((line) => line.startsWith('cache-to:') && /scope=build\b/.test(line)),
          file,
        ).toEqual([]);
  });

  it('reads the build’s layers and its own in check.yml, and writes its own alone', () => {
    expect(caching(check)).toEqual([
      'type=gha,scope=build',
      'type=gha,scope=check',
      'cache-to: type=gha,mode=max,scope=check',
    ]);
    expect(check).toMatch(/^ {10}cache-from: \|\n {12}type=gha,scope=build\n {12}type=gha,scope=check$/m);
  });

  it('names a scope wherever a workflow uses the cache, so none shares the default', () => {
    for (const [file, text] of all) for (const line of caching(text)) expect(line, file).toMatch(/\bscope=[a-z]+$/);
  });
});
