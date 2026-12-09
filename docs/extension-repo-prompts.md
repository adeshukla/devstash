# Prompts for the extension repos

Paste one prompt into a Claude session opened **inside that extension's repo**. Run them per
extension: php-server (`devstash.stackfizz-php`), databases (`devstash.stackfizz-databases`),
live-server (`devstash.stackfizz`), minify-format (`devstash.stackfizz-utilities`), theme
(`devstash.stackfizz-theme`).

Do the Open VSX account steps yourself first (they need your login and a token):

1. Sign in at open-vsx.org with a GitHub account, then link an Eclipse Foundation account.
2. Sign the Publisher Agreement on your Open VSX profile page.
3. Create an access token under Settings, Access Tokens.
4. Create the namespace once: `npx ovsx create-namespace devstash -p <token>`.

Never paste the token into a chat or commit it. Put it in an env var (`OVSX_PAT`) or a CI secret.

---

## Prompt 1: Open VSX publishing

```
This repo is a VS Code extension published on the Microsoft Marketplace as <itemName>.
Cursor, Windsurf and VSCodium cannot see that Marketplace; they use Open VSX. Add Open VSX
publishing.

1. Read package.json (publisher, name, version, engines.vscode, scripts) and any existing
   publish script or CI workflow. Reuse what is there.
2. Add a script "publish:ovsx" that packages the same .vsix we publish to the Marketplace and
   runs `ovsx publish <file> -p $OVSX_PAT`. Install `ovsx` as a devDependency with the
   project's package manager.
3. If a GitHub Actions release workflow exists, add an Open VSX step after the Marketplace
   step, reading the token from a repo secret named OVSX_PAT. Do not create a new workflow if
   none exists; just document the manual command.
4. Check that package.json has: repository, license, categories, keywords, an icon file, and
   engines.vscode compatible with Open VSX. List anything missing; do not invent values.
5. Do NOT run any publish command and do NOT read or write tokens. Tell me what to run.

Done = script (and optional CI step) added, a short "Publishing" section in the README or
CONTRIBUTING with the two commands, and a list of any missing metadata.
```

## Prompt 2: Marketplace README with the devstash.me link

```
Update README.md, which the Marketplace and Open VSX show as the extension's listing page.

Facts you may use: only what this repo's code, package.json and current README already state.
Do not add install counts, ratings, speed claims, platform support or features you cannot
find in the code. If something is unclear, leave a [TODO] and tell me.

1. Keep the existing accurate content. Tighten the opening to one sentence that says what it
   does for the person installing it.
2. Add a "Links" section near the top with:
   - Website and demo: https://devstash.me/extensions/<slug>   (slug: php-server | databases |
     live-server | minify-format | theme)
   - Source and issues: the GitHub repo URL from package.json
   - Also available on Open VSX (Cursor, Windsurf, VSCodium): https://open-vsx.org/extension/devstash/<extension-name>
     (add this line only after I confirm it is published)
3. State limits plainly in a "Requirements" section (for example the PHP extension is Windows
   only for now; macOS and Linux are not supported yet).
4. Add a placeholder line `<!-- GIF: docs/demo.gif, 10 seconds, shows the one-click flow -->`
   where the demo clip goes, and reference docs/demo.gif only once the file exists.
5. Use absolute https image URLs (the Marketplace blocks relative images unless the repo URL
   is set in package.json).

Do not bump the version or publish. Show me the diff.
```

## Prompt 3: GitHub README and demo GIF slot

```
Make the GitHub README match the Marketplace README (same facts, same limits), plus:
- a badge row limited to what is real and verifiable: Marketplace version and Open VSX
  version badges built from the extension id. No download or rating badges yet.
- a "Demo" section holding docs/demo.gif (I will record it; leave the section commented out
  until the file exists).
- a link to https://devstash.me/extensions/<slug>.
Add a LICENSE file only if one is missing, and ask me which licence before creating it.
```

## Recording the GIFs (your side)

10 seconds each, one flow, no narration, 800px wide, under 5 MB (ScreenToGif on Windows).

- php-server: open a PHP folder, click run, browser opens at folder.localhost, edit and save, page reloads.
- databases: click start, the .env change preview, accept.
- live-server: save and reload, then the QR code scanned by the phone.
- minify-format: format a file, then minify it.
- theme: switch between two themes, open the live colour editor.

Send me the files and I will put them in place of the mock demos on devstash.me.
