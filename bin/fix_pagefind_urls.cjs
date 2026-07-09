/*
|--------------------------------------------------------------------------
| Rewrite Pagefind result URLs to clean (extension-less) URLs
|--------------------------------------------------------------------------
|
| Pagefind (v1.5.x) ignores the `data-pagefind-url` attribute in this setup
| and falls back to the on-disk file path, which includes `.html`. The docs
| site is served at clean URLs (e.g. `/guides/basics/routing`), so those
| `.html` links 404. This script rewrites every fragment's `url` field to
| drop a trailing `.html` so search results navigate to the correct page.
|
*/
const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

const fragmentDir = path.join(process.cwd(), 'public', 'pagefind', 'fragment');
if (!fs.existsSync(fragmentDir)) {
  console.log('No pagefind index found at public/pagefind; skipping URL rewrite.');
  process.exit(0);
}

let rewritten = 0;
for (const file of fs.readdirSync(fragmentDir)) {
  const full = path.join(fragmentDir, file);
  const buf = fs.readFileSync(full);
  let txt;
  try {
    txt = zlib.gunzipSync(buf).toString('utf8');
  } catch {
    continue;
  }
  if (!txt.includes('.html')) continue;

  // Only rewrite the dedicated `url` field, leaving in-body links untouched.
  const replaced = txt.replace(/("url":")([^"]*?)\.html(")/g, '$1$2$3');
  if (replaced === txt) continue;

  fs.writeFileSync(full, zlib.gzipSync(Buffer.from(replaced)));
  rewritten++;
}

console.log(`Rewrote ${rewritten} Pagefind fragment URL(s) to clean URLs.`);
