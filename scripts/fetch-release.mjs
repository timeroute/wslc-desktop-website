import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'timeroute/wslc-desktop';
const DEFAULT_BRANCH = 'main';
const RELEASE_API = process.env.RELEASE_API_URL
  || `https://api.github.com/repos/${REPO}/releases/latest`;

const releaseUrl = new URL('../src/data/release.json', import.meta.url);

const LOCALES = [
  {
    key: 'en',
    source: 'CHANGELOG.md',
    fallbackUrl: new URL('../src/data/changelog.fallback.en.md', import.meta.url),
    outUrl: new URL('../src/content/changelog/en.md', import.meta.url),
  },
  {
    key: 'zh',
    source: 'CHANGELOG.zh-CN.md',
    fallbackUrl: new URL('../src/data/changelog.fallback.zh-CN.md', import.meta.url),
    outUrl: new URL('../src/content/changelog/zh.md', import.meta.url),
  },
];

const PLACEHOLDER = `---
placeholder: true
---
`;

function normalizeMarkdown(text) {
  return `${text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').trimEnd()}\n`;
}

function isPlaceholder(text) {
  return /^---\nplaceholder:\s*true\n---\s*$/.test(text.trim());
}

function hasNotes(text) {
  return typeof text === 'string' && text.trim() !== '' && !isPlaceholder(text);
}

function releaseJson(release) {
  return `${JSON.stringify({
    version: release.version,
    versionNumber: release.versionNumber,
    installerName: release.installerName,
    installerUrl: release.installerUrl,
  }, null, 2)}\n`;
}

function assertRelease(release, label) {
  for (const field of ['version', 'versionNumber', 'installerName', 'installerUrl']) {
    if (typeof release[field] !== 'string' || !release[field].trim()) {
      throw new Error(`${label} is missing ${field}`);
    }
  }
  const name = release.installerName.toLowerCase();
  if (!(name.endsWith('-setup.exe') || name.endsWith('.msi'))) {
    throw new Error(`${label} installerName is not a setup.exe or MSI`);
  }
  if (!release.installerUrl.startsWith('https://')) {
    throw new Error(`${label} installerUrl is not https`);
  }
}

function parseVersionParts(versionNumber) {
  const match = String(versionNumber ?? '').trim().match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function isNewerVersion(a, b) {
  const left = parseVersionParts(a);
  const right = parseVersionParts(b);
  if (!left || !right) return false;
  for (let i = 0; i < 3; i += 1) {
    if (left[i] > right[i]) return true;
    if (left[i] < right[i]) return false;
  }
  return false;
}

async function readOptional(url) {
  try {
    return await readFile(url, 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
}

async function readFallback() {
  const raw = await readFile(releaseUrl, 'utf8');
  const release = JSON.parse(raw);
  assertRelease(release, 'src/data/release.json');
  const notes = {};
  for (const locale of LOCALES) {
    const text = await readOptional(locale.fallbackUrl);
    notes[locale.key] = text == null ? '' : normalizeMarkdown(text);
  }
  return { ...release, notes };
}

function apiHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'wslc-desktop-website',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function request(url, headers) {
  const response = await fetch(url, {
    headers,
    redirect: 'follow',
    signal: AbortSignal.timeout(20_000),
  });
  return response;
}

function parseVersion(tag) {
  const raw = String(tag ?? '').trim();
  if (!raw) return null;
  const version = raw.startsWith('v') ? raw : `v${raw}`;
  const versionNumber = version.slice(1);
  if (!/^\d+\.\d+\.\d+(?:[-+].+)?$/.test(versionNumber)) return null;
  return { version, versionNumber };
}

function pickInstaller(assets, version) {
  const prefix = `https://github.com/${REPO}/releases/download/${version}/`;
  const installers = (Array.isArray(assets) ? assets : []).filter((asset) => {
    const name = String(asset?.name ?? '').toLowerCase();
    const url = String(asset?.browser_download_url ?? '');
    const isSetup = name.endsWith('-setup.exe');
    const isMsi = name.endsWith('.msi');
    return (isSetup || isMsi) && url.startsWith(prefix);
  });
  const preferArch = (list) =>
    list.find((asset) => /x86_64|amd64|x64/i.test(asset.name)) ?? list[0] ?? null;
  const setups = installers.filter((asset) => String(asset.name).toLowerCase().endsWith('-setup.exe'));
  const msis = installers.filter((asset) => String(asset.name).toLowerCase().endsWith('.msi'));
  return preferArch(setups) ?? preferArch(msis);
}

// Relative links in a changelog (e.g. the EN/ZH switch line) would 404 on the site.
function absolutizeLinks(text, ref) {
  const base = `https://github.com/${REPO}/blob/${ref}/`;
  return text.replace(
    /\]\((?![a-z][a-z0-9+.-]*:|#|\/)([^)\s]+)\)/gi,
    (_, path) => `](${base}${path})`,
  );
}

async function fetchChangelog(ref, source) {
  const url = `https://raw.githubusercontent.com/${REPO}/${ref}/${source}`;
  try {
    const response = await request(url, {
      Accept: 'text/markdown, text/plain;q=0.9',
      'User-Agent': 'wslc-desktop-website',
    });
    if (!response.ok) return '';
    const text = normalizeMarkdown(await response.text());
    return text.trim() ? absolutizeLinks(text, ref) : '';
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.warn(`${source} unavailable (${message}).`);
    return '';
  }
}

function stripUnreleased(text) {
  return text.replace(/^## \[Unreleased\][\s\S]*?(?=^## \[|(?![\s\S]))/m, '');
}

async function fetchSplitFromDefaultBranch(versionNumber) {
  const notes = {};
  for (const locale of LOCALES) {
    const text = await fetchChangelog(DEFAULT_BRANCH, locale.source);
    notes[locale.key] = text.includes(`## [${versionNumber}]`) ? stripUnreleased(text) : '';
  }
  return notes;
}

async function fetchTagNotes(version, versionNumber) {
  const notes = {};
  for (const locale of LOCALES) {
    notes[locale.key] = await fetchChangelog(version, locale.source);
  }
  if (notes.en && !notes.zh) {
    // Tags cut before the split ship one bilingual CHANGELOG.md. Use the split
    // files from the default branch when they contain this release.
    const split = await fetchSplitFromDefaultBranch(versionNumber);
    if (split.en && split.zh) return split;
    notes.zh = notes.en;
  }
  if (!notes.en) notes.en = notes.zh;
  return notes;
}

async function fetchLatest(fallback) {
  const response = await request(RELEASE_API, apiHeaders());
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  let data;
  try {
    data = JSON.parse(await response.text());
  } catch {
    throw new Error('response was not JSON');
  }
  if (data.draft || data.prerelease) {
    throw new Error('latest release is a draft or prerelease');
  }
  const parsed = parseVersion(data.tag_name);
  if (!parsed) throw new Error(`unrecognized tag ${data.tag_name}`);
  const installer = pickInstaller(data.assets, parsed.version);
  if (!installer) throw new Error('release has no setup.exe or MSI asset');

  const release = {
    version: parsed.version,
    versionNumber: parsed.versionNumber,
    installerName: installer.name,
    installerUrl: installer.browser_download_url,
  };
  assertRelease(release, 'GitHub release');

  let notes = await fetchTagNotes(parsed.version, parsed.versionNumber);
  let noteSource = notes.en ? 'CHANGELOG.md' : '';

  const sameVersion = fallback?.version === release.version;
  if (!noteSource && sameVersion && fallback.notes) {
    notes = { ...fallback.notes };
    if (hasNotes(notes.en) || hasNotes(notes.zh)) noteSource = 'last known changelog';
  }

  const body = typeof data.body === 'string' ? data.body.trim() : '';
  if (!noteSource && body) {
    notes = { en: normalizeMarkdown(body), zh: normalizeMarkdown(body) };
    noteSource = 'release notes';
  }

  return { ...release, notes, noteSource };
}

async function writeIfChanged(url, next) {
  const current = await readOptional(url);
  if (current === next) return false;
  await mkdir(dirname(fileURLToPath(url)), { recursive: true });
  await writeFile(url, next);
  return true;
}

async function writePageChangelogs(release) {
  for (const locale of LOCALES) {
    const text = release.notes[locale.key];
    const body = hasNotes(text) ? normalizeMarkdown(text) : PLACEHOLDER;
    await mkdir(dirname(fileURLToPath(locale.outUrl)), { recursive: true });
    await writeFile(locale.outUrl, body);
  }
}

let fallback = null;
try {
  fallback = await readFallback();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.warn(`Last known release is unreadable (${message}).`);
}

let release = null;
try {
  release = await fetchLatest(fallback);
  // Keep a newer checked-in fallback while GitHub latest still lags (tag/CI in flight).
  if (
    fallback
    && isNewerVersion(fallback.versionNumber, release.versionNumber)
  ) {
    console.warn(
      `GitHub latest is ${release.version}; keeping newer last known ${fallback.version}.`,
    );
    release = {
      ...fallback,
      notes: fallback.notes,
      noteSource: 'last known changelog',
    };
  } else {
    await writeIfChanged(releaseUrl, releaseJson(release));
    if (release.noteSource !== 'last known changelog') {
      for (const locale of LOCALES) {
        const text = release.notes[locale.key];
        await writeIfChanged(
          locale.fallbackUrl,
          hasNotes(text) ? normalizeMarkdown(text) : PLACEHOLDER,
        );
      }
    }
  }
  const notes = release.noteSource || 'no notes';
  console.log(`Fetched ${release.version} (${release.installerName}), notes from ${notes}.`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  if (!fallback) {
    console.error(`Release API unavailable (${message}), and no last known release.`);
    process.exit(1);
  }
  release = { ...fallback, noteSource: 'last known changelog' };
  console.warn(`Release API unavailable (${message}). Using last known ${fallback.version}.`);
}

await writePageChangelogs(release);
