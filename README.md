# Plot Armor site

**Get Plot Armor on the Chrome Web Store:**
https://chromewebstore.google.com/detail/plot-armor/lgadnhmifdlafjompobnbaoogfjcjnej

The public pages of Nick Harder's Chrome extensions, served by GitHub Pages at
`https://nickharder.github.io/plot-armor-site/`. The store listings link here, so these addresses
must not change.

- `daily.json`: the signed daily file Plot Armor downloads once a day (trending titles and their
  packs). The extension refuses it unless its ECDSA P-256 signature checks out.
- `privacy.html`: Plot Armor's privacy policy, the same page the extension carries.
- `<extension>/privacy.html`: each other extension's privacy policy, copied from its own repository
  by `node tools/publish-privacy.mjs <id> "<Name>" <privacy.html> <icon-128.png>`. Change the words
  there, then publish again.
- `support.html`: "Report a problem", one section for each extension (`#no-sale` and so on). Its
  links open prefilled GitHub issues here (Plot Armor's spoiler reports go to plot-armor-packs).
- `page.css`: the style of the support and privacy pages.
- `index.html` and `family/`: a copy of Nick's picks, built in
  [Nick-s-extensions](https://github.com/NickHarder/Nick-s-extensions). It becomes a redirect once
  that site is live.
- `node tools/check.mjs`: fails on a broken link or a missing privacy page. CI runs it.

The private Plot Armor repository's daily workflow builds, signs and pushes `daily.json` and
`privacy.html` with this repository's deploy key. It adds only those two and leaves the rest alone.
