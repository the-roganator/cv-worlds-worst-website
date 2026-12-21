import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// mise.toml names the releases each tool may move within, and mise.lock the one each is at, with its download and
// checksum for every platform the toolchain runs on. CI installs with `--locked`, which fails when the lock has no entry
// for a request, but only for the platform it runs on: this holds the rest to the lock too, so a Mac or the dev
// container never resolves a version of its own.
const read = (path: string) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf-8').replace(/\r\n?/g, '\n');

/** Each tool in mise.toml's [tools], with its request. */
function requests(toml = read('mise.toml')): Map<string, string> {
  const tools = toml.slice(toml.indexOf('\n[tools]\n')).split(/\n\[(?!tools\])/)[0] ?? '';
  return new Map([...tools.matchAll(/^([\w-]+) = "([^"]+)"$/gm)].map(([, tool = '', request = '']) => [tool, request]));
}

/** The platforms mise.toml's settings lock. */
function platforms(toml = read('mise.toml')): string[] {
  const list = /^lockfile_platforms = \[([^\]]*)\]$/m.exec(toml)?.[1] ?? '';
  return [...list.matchAll(/"([^"]+)"/g)].map(([, platform = '']) => platform);
}

interface Locked {
  version: string;
  specifiers: string[];
  /** Each platform locked, with whether it has a download and its checksum. */
  platforms: Map<string, { url: boolean; checksum: boolean }>;
}

/** Each tool in mise.lock. */
function locked(lock = read('mise.lock')): Map<string, Locked> {
  const tools = new Map<string, Locked>();
  for (const [, tool = '', body = ''] of lock.matchAll(/^\[\[tools\.([\w-]+)\]\]\n([\s\S]*?)(?=^\[\[|(?![\s\S]))/gm)) {
    const specifiers = /^specifiers = \[([^\]]*)\]$/m.exec(body)?.[1] ?? '';
    tools.set(tool, {
      version: /^version = "([^"]+)"$/m.exec(body)?.[1] ?? '',
      specifiers: [...specifiers.matchAll(/"([^"]+)"/g)].map(([, specifier = '']) => specifier),
      platforms: new Map(
        [...body.matchAll(/^\[tools\.[\w-]+\."platforms\.([\w-]+)"\]\n((?:[a-z_]+ = .*\n?)*)/gm)].map(
          ([, platform = '', fields = '']) => [
            platform,
            { url: /^url = "https:\/\//m.test(fields), checksum: /^checksum = "sha256:[0-9a-f]{64}"$/m.test(fields) },
          ],
        ),
      ),
    });
  }
  return tools;
}

/** Whether a version is in a request's range: the request itself, or a release that begins with it. */
const within = (version: string, request: string) => version === request || version.startsWith(`${request}.`);

/** The tools whose lock entry is missing, or was made for another request, or holds a version outside it. */
const stale = (wanted: Map<string, string>, lock: Map<string, Locked>) =>
  [...wanted]
    .filter(([tool, request]) => {
      const entry = lock.get(tool);
      return !entry || entry.specifiers.join() !== request || !within(entry.version, request);
    })
    .map(([tool]) => tool);

describe('the toolchain', () => {
  const wanted = requests();
  const lock = locked();

  it('is read from mise.toml and mise.lock', () => {
    expect([...wanted.keys()].sort()).toEqual(['kustomize', 'node', 'pnpm']);
    expect(platforms().sort()).toEqual(['linux-arm64', 'linux-x64', 'macos-arm64', 'macos-x64']);
    expect(read('mise.toml')).toMatch(/^lockfile = true$/m);
  });

  it('has each tool locked at one version, in its range, for its request', () => {
    expect([...lock.keys()].sort()).toEqual([...wanted.keys()].sort());
    expect(stale(wanted, lock)).toEqual([]);
  });

  it('has a download and its checksum for each platform', () => {
    for (const [tool, entry] of lock) {
      expect({ tool, platforms: Object.fromEntries(entry.platforms) }).toEqual({
        tool,
        platforms: Object.fromEntries(platforms().map((platform) => [platform, { url: true, checksum: true }])),
      });
    }
  });

  it("locks the pnpm package.json's packageManager names, which is the one pnpm runs", () => {
    const manager = /"packageManager": "pnpm@([^+"]+)/.exec(read('package.json'))?.[1];
    expect(manager).toMatch(/^\d+\.\d+\.\d+$/);
    expect(lock.get('pnpm')?.version).toBe(manager);
  });

  it("keeps Node exact, for the images' Node to be held to (test/node-pins.test.ts)", () => {
    expect(wanted.get('node')).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('takes a release by hand only once it is seven days old, as a routine update waits', () => {
    expect(read('mise.toml')).toMatch(/^minimum_release_age = "7d"$/m);
    // pnpm waits as long, and refuses rather than falls back to an older release.
    expect(read('pnpm-workspace.yaml')).toMatch(/^minimumReleaseAge: 10080$/m);
    expect(read('pnpm-workspace.yaml')).toMatch(/^minimumReleaseAgeStrict: true$/m);
  });

  it('is stale when a request moves and the lock does not', () => {
    const moved = requests(read('mise.toml').replace(/^kustomize = "\d+"$/m, 'kustomize = "99"'));
    expect(stale(moved, lock)).toEqual(['kustomize']);
    expect(within('5.8.0', '5')).toBe(true);
    expect(within('5.80.0', '5.8')).toBe(false);
  });
});

describe('every use of mise in CI', () => {
  const workflows = readdirSync(new URL('../.github/workflows', import.meta.url))
    .filter((file) => file.endsWith('.yml'))
    .map((file) => [file, read(`.github/workflows/${file}`)] as const);
  // Each step that uses the action, to the next step: its `version` is in that block, wherever it is written.
  const uses = workflows.flatMap(([file, text]) =>
    text
      .split(/\n(?= +- )/)
      .filter((step) => /^ +- uses: jdx\/mise-action@/.test(step))
      .map((step) => ({
        file,
        action: /jdx\/mise-action@(\S+)/.exec(step)?.[1],
        version: /^ +version: (\S+)$/m.exec(step)?.[1],
        token: /^ +github_token: (.*)$/m.exec(step)?.[1],
        tools: /^ +install_args: (.+)$/m.exec(step)?.[1],
        save: /^ +cache_save: (.+)$/m.exec(step)?.[1],
      })),
  );

  it('installs one release of mise, named', () => {
    expect(uses.length).toBeGreaterThan(0);
    expect(uses.length).toBe(workflows.reduce((n, [, text]) => n + text.split('jdx/mise-action@').length - 1, 0));
    const versions = new Set(uses.map(({ version }) => version));
    expect(versions.size).toBe(1);
    expect([...versions][0]).toMatch(/^\d{4}\.\d+\.\d+$/);
  });

  it('hands the action no token: the lock holds every download, so the install asks GitHub’s API nothing', () => {
    for (const { file, token } of uses) expect({ file, token }).toEqual({ file, token: '""' });
    for (const [file, text] of workflows) expect(text, file).not.toContain('persist_github_token');
  });

  it('saves its cache on main alone, from the workflow that installs the tools and runs nothing else', () => {
    const byFile = new Map(uses.map((use) => [use.file, use]));
    expect([...byFile.keys()].sort()).toEqual(['caches.yml', 'check.yml']);
    expect(uses).toHaveLength(2);
    // The same action, mise and tools in both, so the cache one saves is the one the other reads.
    const { file: _, save: __, ...check } = byFile.get('check.yml') ?? {};
    const { file: ___, save, ...caches } = byFile.get('caches.yml') ?? {};
    expect(caches).toEqual(check);
    expect(byFile.get('check.yml')?.save).toBe('false');
    // biome-ignore lint/suspicious/noTemplateCurlyInString: GitHub's expression, asserted as the workflow's text
    expect(save).toBe("${{ github.ref == 'refs/heads/main' }}");
    const warm = read('.github/workflows/caches.yml');
    expect(warm).toMatch(/^permissions: \{\}$/m);
    expect(warm).toMatch(/^ {4}if: github\.ref == 'refs\/heads\/main'$/m);
    expect(warm).toMatch(/^ {4}permissions:\n {6}contents: read\n {4}steps:$/m);
    // Two steps, the checkout and mise's action, and no script: nothing of the repository or its dependencies runs.
    expect(warm.slice(warm.indexOf('\n    steps:\n')).match(/^ {6}- /gm)).toHaveLength(2);
    expect(warm).not.toMatch(/^ +(- )?run:/m);
    expect(warm).toMatch(
      /^ {6}- uses: actions\/checkout@[0-9a-f]{40} # v[\d.]+\n {8}with:\n {10}persist-credentials: false$/m,
    );
    expect(warm).not.toMatch(/pull_request|merge_group|secrets\./);
  });

  it('checks out mise.lock beside mise.toml, so a sparse checkout installs from the lock too', () => {
    for (const [file, text] of workflows) {
      for (const [, indent] of text.matchAll(/^( +)mise\.toml$/gm)) {
        expect({ file, lock: text.includes(`\n${indent}mise.toml\n${indent}mise.lock\n`) }).toEqual({
          file,
          lock: true,
        });
      }
    }
  });
});
