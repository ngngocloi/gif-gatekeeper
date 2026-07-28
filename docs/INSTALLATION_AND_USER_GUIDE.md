# GIF Gatekeeper installation and user guide

GIF Gatekeeper reminds you to take a break after you have used a selected
website for a configured amount of time. When the break begins, the extension
shows your GIF full screen with a countdown.

Your GIF and settings remain in local browser storage. They are not uploaded to
a server.

<p align="center">
  <img src="images/popup-en.png" width="364" alt="GIF Gatekeeper settings popup in English">
</p>

## Contents

- [Download the source code](#1-download-the-source-code)
- [Install on Chrome, Edge, Brave, or Cốc Cốc](#2-install-on-chrome-edge-brave-or-cốc-cốc)
- [Install temporarily on Firefox](#3-install-temporarily-on-firefox)
- [Configure the extension](#4-configure-the-extension)
- [Run a one-minute test](#5-run-a-one-minute-test)
- [How tracking works](#6-how-tracking-works)
- [Permissions and privacy](#7-permissions-and-privacy)
- [Update or uninstall](#8-update-or-uninstall)
- [Troubleshooting](#9-troubleshooting)

## Requirements

- A computer running Chrome, Edge, Brave, Cốc Cốc, or Firefox.
- A valid GIF file no larger than **5 MB** if you want to use your own image.
- Node.js and a build command are not required.

## 1. Download the source code

Choose either of the following methods.

### Option 1: Download a ZIP file

1. Open the [GIF Gatekeeper GitHub repository](https://github.com/ngngocloi/gif-gatekeeper).
2. Select **Code**, then **Download ZIP**.
3. Extract the downloaded file. The folder will normally be named
   `gif-gatekeeper-main`.
4. Open the folder and confirm that `manifest.json` is directly inside it.

You can also [download the ZIP directly](https://github.com/ngngocloi/gif-gatekeeper/archive/refs/heads/main.zip).

### Option 2: Use Git

Open a terminal and run:

```bash
git clone https://github.com/ngngocloi/gif-gatekeeper.git
cd gif-gatekeeper
```

## 2. Install on Chrome, Edge, Brave, or Cốc Cốc

1. Open the browser's extension management page:
   - Chrome: enter `chrome://extensions` in the address bar.
   - Edge: enter `edge://extensions` in the address bar.
   - Brave: enter `brave://extensions` in the address bar.
   - Cốc Cốc: open the menu and select **Extensions** or
     **Manage extensions**.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose the folder that directly contains `manifest.json`. Do not choose its
   parent folder or select the `manifest.json` file itself.
5. Open the browser's extension menu and pin **GIF Gatekeeper** to the toolbar.
6. Reload any website tabs that were already open before installation.

> Do not delete or move the source folder after installation. The browser uses
> that folder to load the unpacked extension.

## 3. Install temporarily on Firefox

1. Make sure you are using Firefox 142 or later.
2. Enter `about:debugging#/runtime/this-firefox` in the address bar.
3. Select **Load Temporary Add-on**.
4. Select `manifest.json` from the GIF Gatekeeper folder.
5. Reload any website tabs that were already open before installation.

This development installation is temporary. Firefox removes the add-on when
the browser is closed or restarted, so you will need to load `manifest.json`
again.

## 4. Configure the extension

Select the **GIF Gatekeeper** icon on the browser toolbar. The popup uses the
browser language when that language is supported.

### Enable the break screen

Check **Show the break screen**. Clear the checkbox when you want to pause the
extension without uninstalling it.

### Set the usage and break times

- **Minutes before the break screen appears:** 1 to 480 minutes. The default is
  10 minutes.
- **Break time:** 1 to 60 minutes. The default is 5 minutes.

### Select target websites

Enter one domain per line or separate domains with commas:

```text
youtube.com
facebook.com
reddit.com
example.com
```

You may paste a complete URL such as
`https://www.youtube.com/watch?v=...`; the extension extracts its domain. A
parent domain also covers its subdomains, so `youtube.com` matches
`www.youtube.com`.

The default list contains `x.com`, `youtube.com`, `facebook.com`, `reddit.com`,
`threads.net`, and `bsky.app`. An entry for `twitter.com` is automatically
normalized to `x.com`.

### Choose a GIF from your device

1. Select **Choose GIF from this device**.
2. Choose a GIF file no larger than 5 MB.
3. Wait for the saved confirmation and check the preview.

The GIF is saved immediately after selection; the main **Save** button is not
required for this step. Select another file to replace it, or select
**Remove custom GIF** to return to the default break screen.

The extension checks the file contents. Renaming a JPG or PNG file to `.gif`
does not make it a valid GIF.

### Save the other settings

After changing the times, enabled state, or website list, select **Save**. The
settings are sent to open tabs. Reload the target tab once if the change does
not take effect immediately.

## 5. Run a one-minute test

1. Open the GIF Gatekeeper popup.
2. Check **Show the break screen**.
3. Set the usage time to `1` minute and the break time to `1` minute.
4. Add `youtube.com` to the target website list.
5. Select **Save**.
6. Open or reload `https://www.youtube.com`.
7. Keep the YouTube tab visible and focused for about one minute.

The break screen and countdown should appear. If you selected a GIF, it is
shown full screen. Otherwise, the extension displays its default break screen.

![Default break screen in English](images/break-screen-en.png)

While the break screen is open, page scrolling is locked and playing videos
are paused. Wait for the countdown to finish, or open the extension popup and
select **End break**.

After testing, change the times to the values you want for normal use.

## 6. How tracking works

- Only domains in the **Target sites** list are tracked.
- The timer increases only while the target tab is visible and focused.
- Switching away from or hiding the target tab can reset the current session.
  This prevents time from being counted while you are not actually viewing the
  website.
- Each matching domain is tracked separately.
- The timer starts over when the break ends or you select **End break**.

## 7. Permissions and privacy

GIF Gatekeeper has no backend. It does not send your GIF, target website list,
or settings to a server.

The extension uses:

- Access to HTTP and HTTPS pages to recognize the current website and display
  the break screen on a selected site.
- The `storage` permission to store settings and GIF data locally.
- The `unlimitedStorage` permission to accommodate Base64 GIF data. The user
  interface still enforces a 5 MB file limit.

The data belongs to the current browser profile and is not synchronized between
devices. Removing the extension also removes its local settings and stored GIF.

## 8. Update or uninstall

### Update a Git installation

Run this command inside the project folder:

```bash
git pull
```

Open the extension management page, select **Reload** on the GIF Gatekeeper
card, and then reload the target website tabs.

### Update a ZIP installation

1. Download and extract the newest ZIP file.
2. If you use a new folder, remove the old unpacked extension and select
   **Load unpacked** with the new folder.
3. Reload the target website tabs.

### Uninstall

Open the extension management page, find **GIF Gatekeeper**, and select
**Remove**. The browser removes the GIF and settings stored by the extension.

## 9. Troubleshooting

### The GIF Gatekeeper icon is missing

Open the browser's extension menu and pin GIF Gatekeeper to the toolbar.

### The break screen does not appear

Check the following:

1. **Show the break screen** is enabled.
2. The current domain is in the target website list.
3. You selected **Save** after changing a time or domain.
4. The target tab is visible and focused.
5. You reloaded the page after installing or updating the extension.

Extensions cannot run on internal pages such as `chrome://extensions`,
`edge://extensions`, or `about:debugging`.

### A GIF cannot be saved

- Confirm that the file is a real GIF no larger than 5 MB.
- Optimize the GIF or try a smaller file.
- Do not use a JPG, PNG, or video that has only been renamed to `.gif`.

### The browser reports a missing `manifest.json`

The wrong folder was selected. Choose the folder where `manifest.json` is
visible directly inside it.

### Firefox loses the extension after a restart

This is expected for a **Temporary Add-on**. Open
`about:debugging#/runtime/this-firefox` and load `manifest.json` again.

## Source code and bug reports

- Source code: [github.com/ngngocloi/gif-gatekeeper](https://github.com/ngngocloi/gif-gatekeeper)
- To report a problem, open
  [GitHub Issues](https://github.com/ngngocloi/gif-gatekeeper/issues) and
  include the browser, browser version, affected website, and reproduction
  steps.
