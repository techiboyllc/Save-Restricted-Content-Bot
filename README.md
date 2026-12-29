# Save Restricted Content Bot website

Promotional site for [@SaveRestrictedContentaBot](https://t.me/SaveRestrictedContentaBot). It is plain HTML, CSS and JavaScript with no build step. It takes no payments and collects no data: every call-to-action opens the bot in Telegram.

## Publish on GitHub Pages

1. Put everything in this folder at the root of the repository, including `.nojekyll`.
2. In the repository, open Settings, then Pages. Choose "Deploy from a branch", your main branch and the `/ (root)` folder.
3. Under Custom domain, enter `bot.bromancehub.com`. Its DNS needs a CNAME record named `bot` that points to `techiboyllc.github.io`. GitHub adds a `CNAME` file to the repository; keep it.

The site is served at https://bot.bromancehub.com/. If you move to another address, replace `https://bot.bromancehub.com/` in `index.html`, `sitemap.xml` and `robots.txt`.

## Where to change things

| What | Where |
| --- | --- |
| Prices and plans | `index.html`, section `id="pricing"`. Also update the prices in the `application/ld+json` block near the top, which search engines read. |
| Features | `index.html`, section `id="features"` |
| Questions | `index.html`, section `id="faq"`, and the same text in the `application/ld+json` block |
| Restrict Saving Content guide | `restrict-saving-content/index.html`, styled by `css/guide.css`. Add any new page to `sitemap.xml`. |
| Monthly user count | `index.html`, the `<small>` line under the first button. Telegram shows the current number on the bot's profile; round it down and update the month. |
| Support contacts | `index.html`, section `id="support"` |
| Colours and type | the `:root` block at the top of `css/site.css` |
| 3D padlock scene | `js/scene.js` |
| Drawings on the cards and phone | `js/art.js` |

## Tell Bing about changes

`39a8fe3a5c06af8bf1bb834e558808bf.txt` is the IndexNow key. It is public by design; keep it at the root. After changing a page, open this address in a browser, with the changed page as `url`:

`https://www.bing.com/indexnow?url=https://bot.bromancehub.com/&key=39a8fe3a5c06af8bf1bb834e558808bf`

Google does not use IndexNow. Use Request indexing in Search Console instead.

## Preview locally

The scripts are JavaScript modules, so opening `index.html` by double-clicking shows a still picture instead of the 3D scene. Run a small server instead: `python3 -m http.server`, then open http://localhost:8000.

## Credits

Three.js (MIT, see `vendor/three-LICENSE.txt`), Marcellus and Commissioner fonts (SIL Open Font License), payment icons from Simple Icons (CC0). Payment and Telegram names and marks belong to their owners.
