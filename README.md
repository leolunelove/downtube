# Downtube

A buildless, responsive landing page for the Graphite Mac app. The Site is owner-private;
no public sharing or app-update audience changes are part of this release.

## Preview

```sh
python3 -m http.server 4873 --bind 127.0.0.1 --directory dist
```

Open `http://127.0.0.1:4873/`. There are no package dependencies or build step.
`node scripts/check.mjs` verifies anchors, local resources and the full installer bytes.
`node --check dist/app.js` checks script syntax.

## App download

The website currently distributes the verified Downloads 1.3.0 build 5 DMG under the
Downtube download filename. The installer still opens as Downloads; the download dialog
explains the installation step and local signing limits. The app itself was not renamed
or rebuilt in this website task. Its private updater channel is unchanged.

The 137,904,931-byte DMG is served as seven files below the
[25 MiB static asset limit](https://developers.cloudflare.com/workers/platform/limits/).
The browser assembles them, verifies each SHA-256 and the complete DMG, then starts one
download. Progress and cancel/error states are real. No installer or update private key
is present in this project.

To prepare a later verified release, update the download version strings and run
`python3 scripts/prepare-download.py /absolute/path/to/release.dmg`. Verify the manifest
against the Mac release record before publishing the Site. The app's update feed is a
separate surface; publishing this website does not publish app updates.

## Product preview

The interactive hero uses illustrative video metadata and authored SVG artwork. It is
clearly labeled as a preview and never fetches YouTube media. Native downloads happen
in the Mac app. The page has no analytics, forms, accounts, external fonts or trackers.
Site access itself is handled by Sites' existing owner-private authentication.

## Browser checks

Desktop layout, the interactive preview completion, format switching, download dialog
and FAQ were reviewed. Mobile views were reviewed at 390 and 320 CSS pixels. The actual
browser download was compared with the original DMG and matched SHA-256
`65fa0d93e87f8f1ad25c47b31023e4b4b547bde989395ee4341b10a0915e1402`.
The browser automation session was interrupted during an earlier download-event wait;
a fresh tab completed the download successfully. The 320-pixel illustration overflow
was corrected and rechecked before publication.
