// Pre-deploy guard: node shop/check.mjs
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const SAMPLE = 'downloads/small-promises-free-starter.pdf';
const errors = [];
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const files = walk(root);
const read = (p) => readFileSync(join(root, p), 'utf8');

for (const file of files) {
  const rel = relative(root, file);
  if (/\.(pdf|zip)$/i.test(rel) && rel !== SAMPLE) errors.push(`${rel}: only the free sample may be in this folder`);
  if (/\.(html|js|mjs|json|md|txt)$/.test(rel) && /(sk|rk)_(live|test)_[A-Za-z0-9]{8,}|whsec_[A-Za-z0-9]{8,}/.test(read(rel)))
    errors.push(`${rel}: looks like a secret key`);
}
if (statSync(join(root, SAMPLE)).size > 1_000_000) errors.push(`${SAMPLE}: larger than expected, is this the full journal?`);

const window = {};
new Function('window', read('assets/js/config.js'))(window);
const config = window.SHOP_CONFIG;
const pages = ['index.html', 'journal/index.html'];

for (const page of [...pages, '404.html']) {
  for (const [, path] of read(page).matchAll(/(?:src|href|data-full)="(\/[^"#?]*)/g)) {
    const target = path.endsWith('/') ? join(path, 'index.html') : path;
    if (!existsSync(join(root, target))) errors.push(`${page}: broken link ${path}`);
  }
}

const product = JSON.parse(read('journal/index.html').match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const approved = (value, hosts) => {
  try { const u = new URL(value); return u.protocol === 'https:' && hosts.includes(u.hostname); } catch { return false; }
};

if (config.mode === 'live') {
  if (!approved(config.digital.checkoutUrl, ['payhip.com', 'buy.stripe.com'])) errors.push('live: digital checkout link missing or not Payhip/Stripe');
  if (!approved(config.paperback.amazonUrl, ['amazon.com', 'www.amazon.com', 'a.co'])) errors.push('live: Amazon link missing or not Amazon');
  if (config.digital.checkoutUrl.includes('/test_')) errors.push('live: digital link is a Stripe test link');
  for (const page of pages) if (read(page).includes('noindex')) errors.push(`live: ${page} still has noindex`);
  if (read('journal/index.html').includes('class="draft-note"')) errors.push('live: draft policy wording not yet approved');
  if (product.offers.some((o) => !o.availability.endsWith('/InStock'))) errors.push('live: structured data availability is not InStock');
  if (read('_headers').includes('noindex')) errors.push('live: _headers still sends noindex');
  if (/^Disallow: \/$/m.test(read('robots.txt'))) errors.push('live: robots.txt still blocks crawlers');
} else {
  for (const page of pages) if (!read(page).includes('noindex')) errors.push(`staging: ${page} is missing noindex`);
}

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK (${config.mode}): ${files.length} files checked`);
