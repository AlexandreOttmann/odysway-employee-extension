# Odysway Employee Extension

A tiny Chrome/Firefox extension that lets Odysway employees toggle an
`odysway_employee_optout` cookie so analytics (GA, Algolia, etc.) stay clean.

## What it does
- Adds a popup toggle to turn *Employee mode* on/off.
- Sets/removes the cookie `odysway_employee_optout=1` on `odysway.com` (and `localhost:3000` for local Nuxt dev).
- Shows an action badge (ON/OFF) so you can see status at a glance.

## Install (unpacked)
1) Open your browser’s extension page.
   - Chrome/Edge: `chrome://extensions`
   - Firefox (MV3): `about:debugging#/runtime/this-firefox`
2) Enable *Developer mode*.
3) Click *Load unpacked* (Chrome) or *Load Temporary Add-on* (Firefox) and select the `extension` folder in this repo.

## Using it
- Click the extension icon and flip the switch. ON creates the cookie, OFF removes it.
- Cookie details: `name=odysway_employee_optout`, `value=1`, `domain=.odysway.com`, `path=/`, `sameSite=lax`, `secure=true` (for HTTPS).
- A badge on the icon shows `ON`/`OFF`.

## Nuxt 4 integration snippet
Example: skip analytics when the cookie is present.

```ts
// plugins/analytics.client.ts
export default defineNuxtPlugin(() => {
  const cookie = useCookie('odysway_employee_optout')
  const isEmployee = cookie.value === '1'

  if (isEmployee) {
    return // stop initializing GA/Algolia/other trackers
  }

  // init trackers here
})
```

## Packaging
- Zip the `extension` folder contents to distribute internally.
- Firefox signing (optional): upload the zip to addons.mozilla.org Developer Hub using the provided `employee-mode@odysway.com` ID in `manifest.json`.
