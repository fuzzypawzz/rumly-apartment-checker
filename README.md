# rumly-apartment-checker

Configurable one-shot browser scraper for authenticated pages. The default
config targets `https://app.rumly.dk/` and prints an apartment count.

## Example Output

![Rumly checker terminal output](docs/images/rumly-check-terminal.png)

## Setup

```bash
npm install
cp config.example.json config.json
```

Edit `config.json` once you know the exact ready text and result pattern from
the authenticated page.

## Run

```bash
npm run count
```

The first run opens Chromium with a project-local profile in `.runtime/profile`.
Log in manually when needed. Later runs reuse the same browser profile.

## Headless Mode

Set `browser.headless` in `config.json` to control whether Chromium is visible:

```json
"browser": {
  "headless": true,
  "timeoutMs": 120000
}
```

Use `true` when the saved Rumly login still works and you want the job to run in
the background. If Rumly logs you out, change `headless` back to `false`, run
the job once, log in in the browser window, and then change it back to `true`.

The job also watches for the configured `loginText`. For Rumly this is:

```json
"loginText": "Log ind hos Rumly"
```

If that text appears, the console prints that it is waiting for login. In
headless mode, that message means you should flip `browser.headless` to `false`
before trying again.

## Inspect

```bash
npm run inspect
```

This opens the site, waits for the configured ready condition, and writes a
screenshot plus HTML to `artifacts/` for tuning selectors and patterns.

## Double-Click

Double-click `Run Rumly Check.command` from Finder. macOS may ask for approval
the first time because it is a local script.

## Config

`ready` supports:

```json
{ "type": "text", "value": "Lejligheder" }
```

or:

```json
{ "type": "selector", "value": "[data-testid='apartments']" }
```

`result` reads text from `selector` if provided, otherwise from the page body.
It then applies `pattern` and returns the configured capture `group`.

`loginText` is optional. When set, the job watches for that text while waiting
for the ready condition and prints a login message when it appears.

Diagnostics may contain private page data. Keep `artifacts/` local.
