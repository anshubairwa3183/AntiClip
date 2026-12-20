<p align="center">
  <img src="img/logo-mark.png" width="88" alt="AntiClip logo">
</p>

<h1 align="center">AntiClip website</h1>

<p align="center">
  The website for <b>AntiClip</b>, a Windows app that watches live streams, finds the moments chat reacts to<br>
  and turns them into vertical Shorts with captions, on your own PC.
</p>

<p align="center">
  <a href="https://YOUR-SITE-URL"><b>Download AntiClip</b></a> ·
  <a href="https://YOUR-SITE-URL/guide.html">How to use it</a>
</p>

---

> [!NOTE]
> **This repository holds the website only.** The AntiClip app and its source code are not here.
> The app can only be downloaded from the website.

## Coming soon to iOS and Android

<p>
  <img src="img/platform-ios.svg" width="28" alt="">&nbsp;<b>iOS</b>: iPhone and iPad, coming soon<br>
  <img src="img/platform-android.svg" width="28" alt="">&nbsp;<b>Android</b>: phones and tablets, coming soon
</p>

AntiClip runs on Windows 10 and 11 today. Phone apps are on the way; the website will have the downloads when they're ready.

## What's on the site

| Page | What it does |
|---|---|
| `index.html` | Landing page. A 3D hero shows a live stream with its chat reacting; scrolling cuts the moment out as a Short. Then the product film plays as you scroll, followed by how it works, specs, videos and past streams, account tabs, privacy, a "Coming soon to iOS and Android" section and an FAQ. |
| `guide.html` | How to use AntiClip, step by step, in 17 sections: installing, connecting YouTube, the "not a bot" check, live clipping, the watchlist, videos and past streams, the layout editor, captions, uploads, tabs, laptops without a GPU, troubleshooting, file locations, shortcuts and the upcoming phone apps. Includes search (press `/`), a contents panel that follows you, and setup checkboxes that remember your progress. |

The site works on phones, tablets, laptops and large monitors, and respects the system "reduce motion" setting.

## Folder layout

```
index.html          landing page
guide.html          how-to guide
css/site.css        shared styles and brand tokens
js/site.js          smooth scroll, custom cursor, page transitions, text reveals
js/home.js          landing page scroll scenes
js/hero3d.js        3D hero (three.js)
js/logo3d.js        3D logo in the final call to action
js/guide.js         guide search, contents, progress, copy buttons
js/guidefx.js       guide header background
js/*.min.js         GSAP, ScrollTrigger, Lenis (bundled, no CDN)
js/three.module.js  three.js (bundled)
fonts/              Geist and Geist Mono
img/                logo, wordmark, app screenshots and platform icons
media/              product film and its poster
```

There is no build step and nothing to install. It is plain HTML, CSS and JavaScript.

## Preview it locally

Opening `index.html` by double-clicking won't show the 3D parts, because browsers block module scripts on `file://`. Run a small local server in this folder instead:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000>.

## Deploying

Any static host works: GitHub Pages, Netlify, Vercel, Cloudflare Pages or your own server. Upload the whole folder as it is.

**The installer is not in this repository.** `AntiClip-Setup-1.1.0.exe` is about 125 MB, which is over GitHub's 100 MB file limit, so `.gitignore` leaves it out. Every Download button on the site links to `AntiClip-Setup-1.1.0.exe` next to `index.html`. When you deploy, either:

- upload the installer to the same folder on your host (Netlify, Vercel, Cloudflare Pages or your own server), or
- host it somewhere else and change the `href="AntiClip-Setup-1.1.0.exe"` links in `index.html` and `guide.html` to its address.

When a new version comes out, update the file name in those links and the version shown on both pages.

## Platform icons

`img/platform-ios.svg` and `img/platform-android.svg` are simple phone placeholders. To show official platform logos, replace those two files with versions you are allowed to use, keeping the same file names. The site and this README pick them up automatically. Check Apple's and Google's brand guidelines first: both limit how their logos and store badges can be used, and store badges are generally meant for apps that are already published.

## Built with

- [three.js](https://threejs.org) for the 3D scenes (MIT)
- [GSAP](https://gsap.com) and ScrollTrigger for the scroll animation ([GSAP standard license](https://gsap.com/standard-license))
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling (MIT)
- [Geist and Geist Mono](https://vercel.com/font), the same fonts as the app (SIL Open Font License)

## License

© 2026 AntiClip. All rights reserved. The text, design, logo, screenshots and film belong to AntiClip and may not be reused without permission. The bundled libraries and fonts keep their own licences, listed above.

YouTube is a trademark of Google LLC. AntiClip is not affiliated with Google.
