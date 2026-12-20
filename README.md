# Plot Armor site

**Get Plot Armor on the Chrome Web Store:**
https://chromewebstore.google.com/detail/plot-armor/lgadnhmifdlafjompobnbaoogfjcjnej

The public files of [Plot Armor](https://nickharder.github.io/plot-armor-site/privacy.html), served
by GitHub Pages at `https://nickharder.github.io/plot-armor-site/`:

- `daily.json`: the signed daily file the extension downloads once a day (trending titles and
  their packs). The extension refuses it unless its ECDSA P-256 signature checks out.
- `privacy.html`: the privacy policy, the same page the extension carries.
- `index.html`: a redirect to Nick's picks, the family page, which now lives in its own repository,
  [Nick-s-extensions](https://github.com/NickHarder/Nick-s-extensions), at
  `https://nickharder.github.io/Nick-s-extensions/`.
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

Everything else here (`index.html`, `support.html` and those copies aside) is not written by hand. The private code repository's daily workflow builds, signs and
pushes both files with this repository's deploy key.
