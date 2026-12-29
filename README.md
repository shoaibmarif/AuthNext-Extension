# AuthNest

One-time codes from QR codes or secret keys. For Firefox, Chrome, Edge and other Chromium browsers. No login, no server, no tracking.

![AuthNest showing accounts and their codes](store/screenshot-1.png)

![The same screen in dark mode, with a category open](store/screenshot-2.png)

![The four ways to add an account](store/screenshot-4.png)

![The settings](store/screenshot-5.png)

## Install

1. Choose **Code > Download ZIP** on [GitHub](https://github.com/shoaibmarif/AuthNext-Extension) and unpack it, or clone the repository.
2. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
3. Choose **Load unpacked** and select the folder that contains `manifest.json`.

In Firefox (140 or newer), open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `manifest.json`. Firefox removes it when it closes.

## Use

- **Add:** scan the QR code on the current page or with the webcam, upload or drop images, paste a screenshot (Ctrl+V), or enter the secret key or `otpauth://` link. The first webcam scan opens in a tab, because a popup cannot show the camera permission question. Google Authenticator export codes work too. In Firefox, uploading images and importing also open in a tab, because Firefox closes a popup when a file window opens.
- **Use a code:** click the code or the copy button to copy it.
- **Rename:** the pencil button changes the name of an account. Its codes stay the same.
- **Search:** type part of a name above the list. It searches the open category, or everything under **All**.
- **Categories:** add one with **+ Category**, then pick it on an account. Accounts added while a category is open go into it. Removing a category keeps its accounts and opens the category before it.
- **Move to another browser:** **Export** here, **Import** there, from the top of the main screen or **Settings > Data**. The export file is not encrypted.
- **Settings:** press the button at the top right for the theme, color, spacing and code size, the sort order, the category menu, blurred codes and closing after a copy.

Accounts are saved only in this browser profile, without encryption. Removing the extension deletes them.

## Sponsors

- [ToolEnhancer](https://toolenhancer.com)
- [CalcDigit](https://calcdigit.com)

## Tests

`npm test` (Node 24, nothing to install)

## Publish

`npm run zip` builds `store/authnest.zip`. It is the same file for every browser. The steps, with the text and answers to paste, are in [store/listing.md](store/listing.md) for the Chrome Web Store and [store/listing-firefox.md](store/listing-firefox.md) for Firefox Add-ons, next to the images.

## Author

Muhammad Shoaib

- [Portfolio](https://shoaibarif.vercel.app/)
- [LinkedIn](https://www.linkedin.com/in/shoaibmarif/)
