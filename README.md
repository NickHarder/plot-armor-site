# Plot Armor site

**Get Plot Armor on the Chrome Web Store:**
https://chromewebstore.google.com/detail/plot-armor/lgadnhmifdlafjompobnbaoogfjcjnej

The public files of [Plot Armor](https://nickharder.github.io/plot-armor-site/privacy.html), served
by GitHub Pages at `https://nickharder.github.io/plot-armor-site/`:

- `daily.json`: the signed daily file the extension downloads once a day (trending titles and
  their packs). The extension refuses it unless its ECDSA P-256 signature checks out.
- `privacy.html`: the privacy policy, the same page the extension carries.
- `index.html`: the family page, "Nick's picks" ("The web, minus the catch."), a one-stop page for
  all six extensions: a row of quick links at the top, then one card each for Plot Armor, No Sale,
  Plainlink, Stand-In, Same Size and Pen Name with its tagline, a "How I use it" line in Nick's
  words, its 15-second promo video (`family/<name>.mp4`, a copy of each repository's
  `store/promo-video.mp4`) and its icon (`family/<name>.png`). Same Size has no promo video yet, so
  its card shows an example of its notice in HTML instead. Written by hand; the store links for the
  extensions not yet published say "Coming soon to Chrome" until each is.
- `support.html`: "Report a problem" for Plot Armor, Plainlink, No Sale, Stand-In, Same Size and
  Pen Name, one section each (`#plot-armor`, `#plainlink`, `#no-sale`, `#stand-in`, `#same-size`,
  `#pen-name`). Its links open prefilled GitHub issues here (Plot
  Armor's spoiler reports go to plot-armor-packs). Written by hand, unlike the files above.

It also serves the privacy policy of Plainlink, a sibling extension, at `plainlink/privacy.html`:
a copy of `store/privacy.html` from the private repository NickHarder/link-cleaner, placed by hand.
Likewise No Sale's at `no-sale/privacy.html`, a copy of `src/privacy.html` from the private
repository NickHarder/no-sale, and Stand-In's at `stand-in/privacy.html`, a copy of `src/privacy.html`
from the private repository NickHarder/stand-in. Your Price's is at `your-price/privacy.html`, a copy
of `src/privacy.html` from NickHarder/your-price with its stylesheet inlined, and `support.html` has
a `#your-price` section. Checkout Snitch's is at `checkout-snitch/privacy.html`, a copy of
`src/privacy.html` from NickHarder/checkout-snitch with its stylesheet inlined, and `support.html`
has a `#checkout-snitch` section. Plot Armor's daily workflow adds only its own files and leaves these
alone.

Everything else here (`index.html`, `family/`, `support.html` and those copies aside) is not written by hand. The private code repository's daily workflow builds, signs and
pushes both files with this repository's deploy key.
