# Plugins for happenings

The directory the app shows under *Mehr → Betreiben → Plugins*. Somebody from the project has read the source code of everything in here.

| Plugin | Does | Reads |
| --- | --- | --- |
| [SDG-Check](https://github.com/federated-happenings/plugin-sdg) | Notes which Sustainable Development Goals an event is about, asks the language model of the instance (needs happenings 0.17.0) | title, description, type |

## How the app uses it

The app reads [index.json](index.json). Nothing is installed until an admin presses the button, and nothing is updated without the same. A file is only accepted if its SHA-256 is the one listed here. Plugins run without network, files or knowledge about people; [how that works](https://github.com/federated-happenings/happenings/blob/main/docs/plugins.md).

## Add yours, or a new version

1. Build the module and put it into `files/` as `<name>-<version>.wasm`. Remove the previous version.
2. Add or change the entry in `index.json`. `node scripts/check.mjs` says whether it fits. A plugin that has the language model asked says `"model": true`.
3. Open a pull request with a link to the exact commit it was built from.

**What we look at:** the source is public and builds to this file; it does what it says; it reads only what it needs; its notes are one sentence, understandable and not advertising; it does not judge people.

AGPL-3.0 for this repository. Every plugin has its own licence.
