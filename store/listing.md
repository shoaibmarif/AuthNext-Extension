# Chrome Web Store listing

## Steps

1. Put the privacy policy online: on GitHub, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save. After a few minutes, check that this address opens: https://shoaibmarif.github.io/AuthNext-Extension/privacy.html
2. Sign in to the [developer dashboard](https://chrome.google.com/webstore/devconsole) with your own account (new accounts pay a one-time fee), choose **New item** and upload `authnest.zip`.
3. Fill in the tabs with the text below and the images from this folder. On the **Account** page, add and verify a contact email.
4. Submit for review.

For an update, raise `version` in `manifest.json` and run `npm run zip` again.

## Store listing tab

- **Name and summary:** taken from `manifest.json`
- **Category:** Privacy & Security
- **Language:** English
- **Store icon:** `../icons/128.png`
- **Screenshots:** `screenshot-1.png` to `screenshot-5.png`, in that order
- **Small promo tile:** `promo.png`
- **Marquee promo tile:** `marquee.png`
- **Homepage URL:** https://github.com/shoaibmarif/AuthNext-Extension
- **Support URL:** https://github.com/shoaibmarif/AuthNext-Extension/issues
- **Mature content:** No

**Description:**

> AuthNest shows your two-factor (2FA) codes right in the browser. Scan the QR code a website gives you, and the code is there whenever you sign in.
>
> • Scan the QR code on the page or with your webcam, upload, drop or paste an image, or type the key
> • Move accounts over from a Google Authenticator export
> • Click a code to copy it
> • Search your accounts and rename them
> • Sort accounts into categories
> • Light and dark mode, four colors, adjustable code size and a compact list
> • Sort by name or date added, and blur codes until you point at them
> • Export and import to move to another browser
>
> No login, no server, no tracking. Your accounts are saved only in your browser profile. The main screen and Settings link to two sponsors, toolenhancer.com and calcdigit.com.
>
> Good to know: saved accounts and export files are not encrypted, so use AuthNest on a computer only you can use. Removing the extension deletes your accounts, so export them first. AuthNest supports time-based codes (TOTP).

## Privacy tab

- **Single purpose:** Shows time-based two-factor codes for accounts the user adds from QR codes or secret keys.
- **storage:** Saves the user's accounts and categories in the browser.
- **activeTab:** Takes one picture of the visible page when the user presses Scan, to read the QR code in it on the computer. The picture is not saved or sent.
- **Remote code:** No. All code is in the package.
- **Data usage:** Tick *Authentication information*. It never leaves the computer, but the store also counts data that is only saved locally. Then read the statements below it and tick them: AuthNest does not sell, share or reuse data.
- **Privacy policy URL:** https://shoaibmarif.github.io/AuthNext-Extension/privacy.html

## Test instructions tab

> No login is needed. Open AuthNest, choose **Enter key**, type the key `JBSWY3DPEHPK3PXP` and any service name, then press **Add account**. A 6-digit code appears and changes every 30 seconds. Click it to copy it.
>
> The camera is optional. It is used only after the user presses **Use webcam**, to read a QR code on the computer. Nothing is recorded or sent.

## Distribution tab

- **Payment:** Free
- **Visibility:** Public
- **Regions:** All regions
