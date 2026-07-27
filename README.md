# GIF Gatekeeper

GIF Gatekeeper is a Manifest V3 browser extension that helps you take breaks
after spending too long on selected websites. When a break starts, it displays
your own GIF full screen with a countdown.

[Hướng dẫn cài đặt và sử dụng bằng tiếng Việt](docs/HUONG_DAN_CAI_DAT_VA_SU_DUNG.md)

## Features

- Choose a GIF from your computer (up to 5 MB).
- Preview, replace, or remove the custom GIF from the extension popup.
- Store the GIF locally in browser extension storage; nothing is uploaded.
- Configure usage time, break length, and target websites.
- English, Japanese, and Vietnamese interface.
- Chrome and Firefox-compatible WebExtension structure.

## Install locally

### Chrome

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose this repository folder.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on**.
3. Choose `manifest.json` from this repository.

Open the extension popup, select **Choose GIF from this device**, and configure
the sites where you want break reminders.

## Privacy

GIF Gatekeeper has no backend and sends no GIF or settings to a server.
Configuration and GIF data stay in the browser's local extension storage.

## Attribution

This project is derived from the MIT-licensed source code of
[Cat Gatekeeper](https://github.com/zokuzoku/cat-gatekeeper) by zokuzoku.
The original project's restricted cat videos, icons, logos, images, and
branding are not included in this repository.

## License

Source code and the new GIF Gatekeeper icons are licensed under the MIT
License. See [LICENSE](LICENSE) and [ASSETS_LICENSE.md](ASSETS_LICENSE.md).
