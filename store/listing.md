# Chrome Web Store listing

## Steps

1. Sign in to the [developer dashboard](https://chrome.google.com/webstore/devconsole) with your own account (new accounts pay a one-time fee), choose **New item** and upload `authnest.zip`.
2. Fill in the tabs with the text below and the images from this folder. On the **Account** page, add and verify a contact email.
3. Submit for review.

For an update, raise `version` in `manifest.json` and run `npm run zip` again.

## Store listing tab

- **Name and summary:** taken from `manifest.json`
- **Category:** Privacy & Security
- **Language:** English
- **Store icon:** `icon-128.png` (not `icon.svg`, the store takes PNG only)
- **Screenshots:** `screenshot-1.png` to `screenshot-5.png`, in that order
- **Small promo tile:** `promo.png`
- **Marquee promo tile:** `marquee.png`
- **Homepage URL:** https://github.com/shoaibmarif/AuthNext-Extension
- **Support URL:** https://github.com/shoaibmarif/AuthNext-Extension/issues
- **Mature content:** No

**Description:**

```text
AuthNest is a free 2FA authenticator for your browser. It creates the 6-digit codes that websites ask for when you sign in, so you don't have to reach for your phone.

It works with websites that let you use an authenticator app for two-factor authentication (also called two-step verification).

HOW IT WORKS
1. On the website, turn on two-factor authentication and choose the option to use an app.
2. Open AuthNest and scan the QR code the website shows you.
3. Next time you sign in, open AuthNest, click the code to copy it and paste it into the website.

EASY WAYS TO ADD AN ACCOUNT
• Scan the QR code on the open page
• Hold the QR code up to your webcam
• Upload, drop or paste a picture of it
• Type the secret key yourself
• Move over from a Google Authenticator export

KEEP EVERYTHING ORGANIZED
• Search and rename your accounts
• Group them into categories, such as Work and Personal
• Sort by name or date added

MAKE IT YOURS
• Light and dark mode
• Four accent colors
• Larger or smaller text for the codes, and a compact list
• Blur the codes until you point at them

PRIVATE BY DESIGN
• No login or sign-up
• No tracking
• No server: your accounts are saved only in your browser, on your computer

BACKUP AND TRANSFER
Save everything to a file, then import it in another browser. There is no automatic sync.

PLEASE KNOW BEFORE YOU START
• Saved accounts and export files are not encrypted. Use AuthNest only on a computer you trust, and keep export files safe.
• Removing the extension deletes your accounts, so export them first.
• AuthNest supports time-based one-time passwords (TOTP), the type most authenticator apps use. It does not support counter-based ones (HOTP).

HELP
Questions or problems: https://github.com/shoaibmarif/AuthNext-Extension/issues

SPONSORS
• ToolEnhancer: https://toolenhancer.com
• CalcDigit: https://calcdigit.com

DEVELOPER
Portfolio: https://shoaibarif.vercel.app/
```

## Privacy tab

**Single purpose**

```text
AuthNest is a two-factor authentication (2FA) code generator. It shows the time-based 6 to 8 digit codes for accounts the user adds by scanning a QR code or typing a secret key, so the user can copy a code and sign in. Every feature (scanning, categories, search, import and export) supports adding, organizing or showing those codes.
```

**storage justification**

```text
Used to save the accounts the user adds (service name, account name, secret key and code settings) and the user's categories, so they are still there when the browser is opened again. The data is kept in chrome.storage.local on the user's computer. It is not synced and is not sent to any server.
```

**activeTab justification**

```text
Used only when the user opens AuthNest and chooses to scan the current page for a 2FA QR code. AuthNest then takes one picture of the visible part of that tab and reads the QR code from it on the user's computer. The picture is not saved or sent anywhere. AuthNest does not read pages in the background, and activeTab avoids asking for access to all websites.
```

**Remote code** (if asked): No, I am not using remote code.

**Data usage:** the store counts data that is only handled on the user's computer. Tick:

- *Personally identifiable information*: account names can be email addresses.
- *Authentication information*: 2FA secret keys.
- *Website content*: the one picture taken when scanning a page.

Leave the other six empty. Tick all three statements below them.

**Privacy policy URL:** required, and AuthNest has no policy page. Add one before submitting.

## Test instructions tab

> No login is needed. Open AuthNest, choose **Enter key**, type the key `JBSWY3DPEHPK3PXP` and any service name, then press **Add account**. A 6-digit code appears and changes every 30 seconds. Click it to copy it.
>
> The camera is optional. It is used only after the user presses **Use webcam**, to read a QR code on the computer. Nothing is recorded or sent.

## Distribution tab

- **Payment:** Free
- **Visibility:** Public
- **Regions:** All regions
