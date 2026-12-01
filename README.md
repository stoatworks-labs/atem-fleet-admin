# ATEM Fleet Admin

> **AI-assisted project.** This codebase was created with [Claude](https://claude.com/claude-code)
> (Anthropic), directed and reviewed by a human author. Check the configurations
> it generates on your own hardware before a production load, especially the
> Mini streaming/recording XML, which is reconstructed from the protocol rather
> than checked against a real Mini save file.

Set up a **whole fleet of Blackmagic ATEM switchers in one go**. Define as many
ATEMs as you like in one place, build each one's configuration through forms that
know what that model can do (dropdowns and text fields), then either:

1. **Generate folders:** write a loadable `config.xml` + `Media/` folder per
   device, to load by hand into ATEM Software Control, or
2. **Connect & apply:** push the settable part of the config to a switcher
   over the network via [`atem-connection`](https://www.npmjs.com/package/atem-connection).

It's built with electron-vite + React + TypeScript, the same stack as its sibling
[animATEM](https://github.com/stoatworks-labs/animATEM).

The [project page](https://stoatworks-labs.com/software/atem-fleet-admin/) has the downloads, the user guide and the video. The browser build is at [atem-fleet-admin.stoatworks-labs.com](https://atem-fleet-admin.stoatworks-labs.com), with a [page of its own](https://stoatworks-labs.com/web-tools/atem-fleet-admin/) on Stoatworks Labs.

[![Watch it running (45 seconds)](docs/video-thumb.png)](https://www.youtube.com/watch?v=r8oRdKLFgGk)

*A 45-second tour of the actual app. Two switchers of different models, showing the
form adapt: a Mini Extreme gets Streaming and Recording tabs, and a 4 M/E Broadcast
Studio gets SuperSource instead.*

![ATEM Fleet Admin: a three-switcher fleet with the Inputs / Outputs tab open on a
4 M/E Broadcast Studio 4K](docs/screenshots/fleet-admin.png)

*The same thing as a still: three switchers in the sidebar, two models between
them. The selected 4 M/E has a SuperSource tab and twenty inputs with full AUX
routing, and the Mini Extremes above it show neither.*

![Architecture](docs/architecture.svg)

<!-- downloads:start -->

## Download

**[v0.4.10](https://github.com/stoatworks-labs/atem-fleet-admin/releases/tag/v0.4.10)** — prebuilt for macOS, Windows and Linux. Pick your platform:

<details>
<summary><b>macOS</b> — Universal (Apple Silicon + Intel), Apple Silicon, Intel</summary>

| Build | Download | Size |
| --- | --- | --- |
| Universal (Apple Silicon + Intel) · .dmg disk image | [`atem-fleet-admin-0.4.10-macos-universal.dmg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-macos-universal.dmg) | 90 MB |
| Apple Silicon · .dmg disk image | [`ATEM.Fleet.Admin-0.4.10-arm64.dmg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-arm64.dmg) | 129 MB |
| Intel · .dmg disk image | [`ATEM.Fleet.Admin-0.4.10.dmg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10.dmg) | 136 MB |
| Universal (Apple Silicon + Intel) · .pkg installer | [`atem-fleet-admin-0.4.10-macos-universal.pkg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-macos-universal.pkg) | 90 MB |
| Apple Silicon · .pkg installer | [`atem-fleet-admin-0.4.10-macos-arm64.pkg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-macos-arm64.pkg) | 129 MB |
| Intel · .pkg installer | [`atem-fleet-admin-0.4.10-macos-x64.pkg`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-macos-x64.pkg) | 137 MB |
| Apple Silicon · .zip archive | [`ATEM.Fleet.Admin-0.4.10-arm64-mac.zip`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-arm64-mac.zip) | 130 MB |
| Intel · .zip archive | [`ATEM.Fleet.Admin-0.4.10-mac.zip`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-mac.zip) | 137 MB |

</details>

<details>
<summary><b>Windows</b> — x64 & ARM64, x64, ARM64</summary>

| Build | Download | Size |
| --- | --- | --- |
| x64 & ARM64 · .exe installer | [`atem-fleet-admin-0.4.10-setup.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-setup.exe) | 258 MB |
| x64 · .exe installer | [`atem-fleet-admin-0.4.10-x64-setup.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-x64-setup.exe) | 132 MB |
| ARM64 · .exe installer | [`atem-fleet-admin-0.4.10-arm64-setup.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-arm64-setup.exe) | 126 MB |
| x64 & ARM64 · portable .exe | [`atem-fleet-admin-0.4.10-portable.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-portable.exe) | 234 MB |
| x64 · portable .exe | [`atem-fleet-admin-0.4.10-x64-portable.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-x64-portable.exe) | 119 MB |
| ARM64 · portable .exe | [`atem-fleet-admin-0.4.10-arm64-portable.exe`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10-arm64-portable.exe) | 114 MB |
| x64 · .zip archive | [`ATEM.Fleet.Admin-0.4.10-win.zip`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-win.zip) | 168 MB |
| ARM64 · .zip archive | [`ATEM.Fleet.Admin-0.4.10-arm64-win.zip`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-arm64-win.zip) | 166 MB |

</details>

<details>
<summary><b>Linux</b> — x64, ARM64</summary>

| Build | Download | Size |
| --- | --- | --- |
| x64 · .deb package (Debian/Ubuntu) | [`atem-fleet-admin_0.4.10_amd64.deb`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin_0.4.10_amd64.deb) | 109 MB |
| ARM64 · .deb package (Debian/Ubuntu) | [`atem-fleet-admin_0.4.10_arm64.deb`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin_0.4.10_arm64.deb) | 104 MB |
| x64 · .rpm package (Fedora/RHEL) | [`atem-fleet-admin-0.4.10.x86_64.rpm`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10.x86_64.rpm) | 97 MB |
| x64 · .rpm package (Fedora/RHEL) | [`ATEM.Fleet.Admin-0.4.10-1.x86_64.rpm`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-1.x86_64.rpm) | 58 MB |
| ARM64 · .rpm package (Fedora/RHEL) | [`atem-fleet-admin-0.4.10.aarch64.rpm`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/atem-fleet-admin-0.4.10.aarch64.rpm) | 92 MB |
| x64 · AppImage | [`ATEM.Fleet.Admin-0.4.10.AppImage`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10.AppImage) | 136 MB |
| ARM64 · AppImage | [`ATEM.Fleet.Admin-0.4.10-arm64.AppImage`](https://github.com/stoatworks-labs/atem-fleet-admin/releases/download/v0.4.10/ATEM.Fleet.Admin-0.4.10-arm64.AppImage) | 137 MB |

</details>

All builds, checksums and release notes: [github.com/stoatworks-labs/atem-fleet-admin/releases](https://github.com/stoatworks-labs/atem-fleet-admin/releases).

macOS builds are signed and notarised and open normally. The Windows builds are unsigned, so SmartScreen warns once — see [Windows SmartScreen & Defender Firewall](#windows-smartscreen--defender-firewall) for the one-time click-through.

<!-- downloads:end -->

## Why

Configuring ATEMs one at a time in ATEM Software Control (input/output names,
SuperSource, media pools, streaming/recording, transitions) is slow, and across a
fleet it's very easy to get one of them wrong. Fleet Admin turns it into a single
pass through a set of forms, with a project file (`*.afa.json`) you can repeat and
keep under version control.

## Model-aware profiles

Each device is assigned a model. The editor only shows the tabs and options that
model supports, and the XML generator only writes the sections it has. Phase 1
ships two profiles covering the two hardware classes:

| Capability              | ATEM Mini Extreme ISO | ATEM 4 M/E Broadcast Studio 4K |
| ----------------------- | :-------------------: | :----------------------------: |
| Input / output names    |          ✅           |               ✅               |
| Output routing (AUX)    |          ✅           |               ✅               |
| UVC / USB-C output      |          ✅           |               —                |
| Default transition      |          ✅           |               ✅               |
| Fade to black           |          ✅           |               ✅               |
| DVE                     |          ✅           |               ✅               |
| Media pool + players    |          ✅           |               ✅               |
| Streaming               |          ✅           |               —                |
| Recording (bitrate/ISO) |          ✅           |               —                |
| SuperSource             |           —           |               ✅               |
| Multi-M/E               |           —           |           ✅ (4 M/E)           |

Adding a model is one new entry in [`src/shared/models.ts`](src/shared/models.ts).

## Fields covered

Input/output names · show/project name (recorder filename) · recording bitrate ·
recording mode (program vs ISO) · output sources incl. UVC · SuperSource layout &
sources · media pool items · media player assignments · streaming destination /
key / type / bandwidth · fade-to-black on/off · default transition time & type ·
DVE settings.

## The two output paths

### Generate folders (highest fidelity)

Pick an output directory, and Fleet Admin writes:

```
<OutputDir>/<FleetName>/<DeviceName>/config.xml
<OutputDir>/<FleetName>/<DeviceName>/Media/...
```

Drag the `Media/` files into the switcher's media pool, then use ATEM Software
Control's **Load** to apply `config.xml`. The `<Profile>` XML follows the element,
attribute and nesting conventions of real ATEM save files
(see [`xmlGenerator.spec.ts`](src/shared/xmlGenerator.spec.ts)).

### Connect & apply (live)

Set a network address on the Project tab and click **Connect & apply selected**.
The settable subset (input names, AUX routing, SuperSource boxes, media-player
assignments, transition/FTB rates, streaming service, ISO mode) is applied live.
Settings the Ethernet protocol can't reach (media-pool uploads, UVC routing,
recording bitrate) are reported as **folder-export only**, so nothing gets left
out without you being told.

> **Note on Mini streaming/recording XML.** There was no ATEM Mini save file to use
> as ground truth, so the Mini `<Streaming>`/`<Recording>` XML elements are
> reconstructed from the protocol and should be checked against a real Mini.
> The live **Connect & apply** path is the one to trust for those fields.

## Three ways to run it

The same tool comes as **three targets** from this one repo, all sharing the
provisioning logic (`src/shared`):

1. **Electron desktop app:** the native app (`npm run dev`), packaged as
   installers on the main release. It uses IPC and native file dialogs.
2. **Web app + av-launcher tray shell:** a local Node server (`src/server`)
   serving the same React UI in the browser, wrapped in the fleet's
   [av-launcher](https://github.com/stoatworks-labs/av-launcher) shell so it lives
   in the menu bar (pick interface + port, Start/Stop, Open). It ships as a
   self-contained desktop app with its own Node runtime inside; see
   [`launcher/`](launcher). That's how the sibling
   [atem-overseer](https://github.com/stoatworks-labs/atem-overseer) ships too. The
   tray app ships for macOS, Windows and Linux (`.deb`/`.rpm`).
3. **Hosted build, with no install and no backend.** The same React UI with no
   server behind it at all (`npm run static:build`), publishable as static assets
   on a Cloudflare Worker. Every ATEM profile is generated in your own tab by the
   same `generateDeviceXml` the desktop app runs, and the export arrives as a
   `.zip` of the identical folder tree. **Nothing is uploaded**, so your fleet file
   never leaves your machine. It's live at
   **[atem-fleet-admin.stoatworks-labs.com](https://atem-fleet-admin.stoatworks-labs.com)**.

[![Watch the browser build (47 seconds)](docs/video-web-thumb.png)](https://www.youtube.com/watch?v=s6JW94yhUHs)

*A 47-second tour of the hosted build, filmed at that address: a four-switcher
fleet built from scratch, the forms adapting to each model, and a `.zip` of
loadable `config.xml` folders put together in the tab. The festival and its
addresses are made up; the export is real.*

The React UI is identical across all three; only `window.api` differs (Electron
IPC, HTTP, or nothing; see [`src/web/`](src/web)). Each backend declares what it
can do through `capabilities`, and the UI adapts rather than offering buttons
that can't work.

### What the hosted build can't do

| | Desktop / tray | Hosted |
|---|---|---|
| Model-aware forms, XML generation | ✅ | ✅ |
| Export the per-device folder tree | ✅ directories | ✅ `.zip` download |
| Open / save a fleet project | ✅ | ✅ |
| Copy media-pool files into the export | ✅ | ❌ `MEDIA.txt` manifest instead |
| **Connect & apply** over the network | ✅ | ❌ |
| Diagnostics bundle | ✅ | ❌ |

The three exclusions come from the same limitation: a web page can't open a TCP
socket to a switcher on your LAN, can't read a file from a path you typed, and
has no log folder on disk to collect into a diagnostics bundle.
Media pool items still generate correctly in the XML; it's only the source files
that aren't gathered, so each device folder carries a `MEDIA.txt` naming what to
load into which slot. **Use the desktop app for live apply.**

## Documentation

| Doc | Contents |
|---|---|
| [docs/USER-GUIDE.md](docs/USER-GUIDE.md) | Provisioning a fleet: both output paths, what to check, troubleshooting |
| [docs/API.md](docs/API.md) | HTTP + IPC surfaces, the model catalog, the full apply-step table, export layout |
| [docs/DEVELOPING.md](docs/DEVELOPING.md) | Three run targets, three tsconfigs, and the catalog invariant |

## Develop

```bash
npm install

# Electron target
npm run dev          # launch the Electron app
npm run build        # electron-vite production build

# Web target
npm run server:dev   # run the web server (tsx watch) on :4720
npm run preview:web  # vite dev server for the web UI on :5199 (proxies /api → :4720)
npm run web          # build web + server, then serve at http://localhost:4720

# Hosted target (no backend)
npm run preview:static  # vite dev server for the backend-less UI on :5200
npm run static:build    # production build into out-static/
npm run deploy:static   # build, then publish the Worker (needs Cloudflare creds)

# Shared
npm test             # vitest unit tests (XML generator, exporter, network apply)
npm run typecheck    # node (electron) + web + server
```

Electron installers: `npm run build:mac` / `build:win` / `build:linux`
(win/mac/linux × x64/arm64 via electron-builder). The av-launcher desktop app is
built by `.github/workflows/release-desktop.yml` (see [`launcher/README.md`](launcher/README.md)).

## Architecture

- [`src/shared/`](src/shared): `models.ts` (capability profiles), `config.ts`
  (the single source-of-truth data model), `protocol.ts` (IPC types + backend
  capabilities), `xmlGenerator.ts` and `names.ts`. Everything here is pure and
  runs unchanged in Electron, in Node and in a browser tab.
- [`src/main/services/`](src/main/services): `folderExporter.ts`,
  `fleetStore.ts` and `networkApply.ts`, the parts that need a filesystem or a
  socket.
- [`src/web/`](src/web): the two browser backends (`webApi.ts` over HTTP,
  `staticApi.ts` over nothing) and the in-browser archive builder.
- [`src/renderer/src/`](src/renderer/src): the React UI, with the fleet sidebar,
  a capability-gated tabbed device editor and the export bar.

## Disclaimer

Not affiliated with or endorsed by Blackmagic Design. "ATEM" is a trademark of
Blackmagic Design.

## Windows SmartScreen & Defender Firewall

macOS builds are **Developer ID-signed and notarised by Apple**, so they open
normally, with no Gatekeeper warning and no quarantine step. The Windows
binaries **aren't** code-signed, so Windows still warns you the first time.

- **Windows**: SmartScreen shows *"Windows protected your PC"* →
  **More info** → **Run anyway**.
- **Windows Defender Firewall**: the first launch pops up *"Allow ATEM Fleet Admin
  to communicate on these networks"*. Tick **Private** (and **Domain** on a managed
  network). ATEM Fleet Admin needs it to serve the web UI and push configuration to
  ATEMs over the network. Deny it and "Connect & apply" will fail, though the
  folder-export path still works offline.
- **Linux**: no signing gate.

Per-artifact steps, self-signing, checksum verification and the Defender Firewall
reset procedure are in **[docs/UNSIGNED.md](docs/UNSIGNED.md)**.

## License

MIT

<!-- attributions:start -->
This project is built on other people's work — see [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
<!-- attributions:end -->
