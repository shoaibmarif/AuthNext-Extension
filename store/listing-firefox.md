# Firefox Add-ons listing

## Steps

1. Sign in to the [developer hub](https://addons.mozilla.org/developers/) with your own Mozilla account (free) and choose **Submit a New Add-on**, then **On this site**.
2. Upload `authnest.zip`, the same file as for Chrome.
3. Fill in the pages with the answers below and submit.
4. After submitting, open **Edit Product Page** and add the icon and screenshots.

For an update, raise `version` in `manifest.json` and run `npm run zip` again. Never change the `id` in `manifest.json` after the first upload: Firefox would treat it as a different add-on.

## Upload page

- **Compatible with:** Firefox only. Leave *Firefox for Android* empty.
- **Do you need to submit source code?** No. Nothing in the package is minified, combined or generated.

## Describe add-on page

- **Name:** `AuthNest – 2FA Authenticator`
- **Add-on URL:** `authnest`
- **Summary:** taken from `manifest.json`: `Scan a QR code and get your 2FA codes in the browser. No login, no tracking: accounts stay on your computer.`
- **Description:** the same text as for Chrome, under **Description** in [listing.md](listing.md). It names the sponsors, which Mozilla requires.
- **This add-on is experimental:** leave empty
- **Requires payment, non-free services or software, or additional hardware:** leave empty
- **Category:** Privacy & Security
- **Support email:** optional and shown publicly
- **Support website:** https://github.com/shoaibmarif/AuthNext-Extension/issues
- **License:** *All Rights Reserved*, which matches the repository having no license. Choose *MIT License* to let others reuse the code.
- **This add-on has a privacy policy:** leave empty. Mozilla needs one only when data leaves the computer.

**Notes to reviewer:**

```text
HOW TO TEST
No login is needed. Open AuthNest, choose "Enter key", type the key JBSWY3DPEHPK3PXP and any service name, then press "Add account". A 6-digit code appears and changes every 30 seconds. Click it to copy it.

DATA
Nothing leaves the computer. The add-on makes no network requests (the one fetch() in app.js reads the captured picture from a data: URL). Accounts are kept in storage.local.

PERMISSIONS
- storage: saves the accounts and categories the user adds.
- activeTab: takes one picture of the visible tab when the user chooses to scan the page, and reads the QR code from it locally. The picture is not saved.
- The camera is optional. It is used only after the user presses "Use webcam".

TABS
"Import", "Upload images" and the first webcam scan open the add-on in a tab, because Firefox closes a popup when a file window or a permission question opens.

THIRD-PARTY FILES (unmodified)
- vendor/qr/index.js and decode.js, from qr 0.7.2:
  https://unpkg.com/qr@0.7.2/index.js
  https://unpkg.com/qr@0.7.2/decode.js
  Source: https://github.com/paulmillr/qr
- vendor/poppins, the Poppins font from Fontsource:
  https://www.npmjs.com/package/@fontsource/poppins

There is no build step. The package holds the source files as written.
Source: https://github.com/shoaibmarif/AuthNext-Extension
```

## Edit Product Page

- **Homepage:** https://github.com/shoaibmarif/AuthNext-Extension
- **Icon:** `icon-128.png`
- **Screenshots:** `screenshot-1.png` to `screenshot-5.png`, in that order
