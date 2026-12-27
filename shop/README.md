# Shop storefront (shop.ritikasharma.com)

Static HTML/CSS/JS. No build step. Deploy this `shop/` folder on its own; the main
site excludes it through `/.vercelignore`.

## Preview locally

```bash
python3 -m http.server 4173 --directory shop
```

## Check before every deploy

```bash
node shop/check.mjs
```

## Host

Use a host whose plan allows commercial use. Vercel's terms limit the Hobby plan to
personal or non-commercial use, so use Cloudflare Pages (suggested) or Vercel Pro.

Cloudflare Pages settings: framework "None", no build command, output directory `shop`.
`_headers` and `404.html` are picked up automatically.

## Files that must never be committed

The full journal PDFs and print files. Upload the digital edition to the checkout
provider, which delivers it after payment. Payhip does this itself; a bare Stripe
Payment Link does not send a file, so Stripe needs a separate delivery step.

## Launch checklist (each step needs the owner's approval)

- [ ] Title and brand clearance; artwork rights confirmed
- [ ] KDP preview and physical proof approved; AI-content disclosure answered
- [ ] Work authorisation / business registration and sales tax position confirmed
- [ ] Licensing and refund wording approved; remove the `draft-note` paragraphs
- [ ] Upload the digital edition to the checkout provider and test delivery
- [ ] Put the two links in `assets/js/config.js` and set `mode: 'live'`
- [ ] Set both JSON-LD offers in `journal/index.html` to `https://schema.org/InStock`
- [ ] Remove `noindex` (both pages and `_headers`) and allow crawling in `robots.txt`
- [ ] `node shop/check.mjs` passes
- [ ] Add the DNS record for `shop`, then point the main-site "Shop" nav link (`index.html#shop` / `#shop` in all eight pages) to `https://shop.ritikasharma.com/`
