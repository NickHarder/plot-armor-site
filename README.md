# Plot Armor site

**Get Plot Armor on the Chrome Web Store:**
https://chromewebstore.google.com/detail/plot-armor/lgadnhmifdlafjompobnbaoogfjcjnej

The public files of [Plot Armor](https://nickharder.github.io/plot-armor-site/privacy.html), served
by GitHub Pages at `https://nickharder.github.io/plot-armor-site/`:

- `daily.json`: the signed daily file the extension downloads once a day (trending titles and
  their packs). The extension refuses it unless its ECDSA P-256 signature checks out.
- `privacy.html`: the privacy policy, the same page the extension carries.

It also serves the privacy policy of Plainlink, a sibling extension, at `plainlink/privacy.html`:
a copy of `store/privacy.html` from the private repository NickHarder/link-cleaner, placed by hand.
Plot Armor's daily workflow adds only its own files and leaves this one alone.

Everything else here is not written by hand. The private code repository's daily workflow builds, signs and
pushes both files with this repository's deploy key.
