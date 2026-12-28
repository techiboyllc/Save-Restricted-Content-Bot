# Save Restricted Content Bot website

Promotional site for [@SaveRestrictedContentaBot](https://t.me/SaveRestrictedContentaBot). It is plain HTML, CSS and JavaScript with no build step. It takes no payments and collects no data: every call-to-action opens the bot in Telegram.

## Publish on GitHub Pages

1. Put everything in this folder at the root of the repository, including `.nojekyll`.
2. In the repository, open Settings, then Pages. Choose "Deploy from a branch", your main branch and the `/ (root)` folder.
3. The site appears at https://techiboyllc.github.io/Save-Restricted-Content-Bot/ after a minute or two.

If you move to another address or a custom domain, replace `https://techiboyllc.github.io/Save-Restricted-Content-Bot/` in `index.html` and `sitemap.xml`, and the home link in `404.html`.

## Where to change things

| What | Where |
| --- | --- |
| Prices and plans | `index.html`, section `id="pricing"`. Also update the prices in the `application/ld+json` block near the top, which search engines read. |
| Features | `index.html`, section `id="features"` |
| Questions | `index.html`, section `id="faq"`, and the same text in the `application/ld+json` block |
| Support contacts | `index.html`, section `id="support"` |
| Colours and type | the `:root` block at the top of `css/site.css` |
| 3D padlock scene | `js/scene.js` |
| Drawings on the cards and phone | `js/art.js` |

## Preview locally

The scripts are JavaScript modules, so opening `index.html` by double-clicking shows a still picture instead of the 3D scene. Run a small server instead: `python3 -m http.server`, then open http://localhost:8000.

## Credits

Three.js (MIT, see `vendor/three-LICENSE.txt`), Marcellus and Commissioner fonts (SIL Open Font License), payment icons from Simple Icons (CC0). Payment and Telegram names and marks belong to their owners.
