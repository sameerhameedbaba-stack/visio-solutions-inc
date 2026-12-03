# Third-party notices

## React Bits

Components in `src/components/bits/` are adapted from
[React Bits](https://github.com/DavidHDev/react-bits) (commit `e12c221`):
Grainient, SpotlightCard, Magnet, ShinyText, GradientText, LogoLoop and ScrollReveal.

Changes made here: typing adjusted for this project's `noUncheckedIndexedAccess`
setting; ScrollReveal also gained an `as` prop (noted in its header). No other
behavioural changes.

```
MIT + Commons Clause License Condition v1.0

Copyright (c) 2026 David Haz

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, and distribute the Software as part of an
application, website, or product, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

Commons Clause Restriction

You may use this Software, including for any commercial purpose, so long as you
do not sell, sublicense, or redistribute the components themselves-whether alone,
in a bundle, or as a ported version.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

In practice: using these components inside this website is permitted. Do not
publish or sell the components themselves (for example as a UI kit or template).

## GSAP

[GSAP](https://github.com/greensock/GSAP) (`gsap`, `@gsap/react`), including the
ScrollTrigger and SplitText plugins, is used under GreenSock's standard
"no charge" license: https://gsap.com/standard-license

## Lenis

[Lenis](https://github.com/darkroomengineering/lenis) is used under the MIT
license. Copyright (c) 2024 darkroom.engineering.

## /summary and /report presentation decks

- **Microsoft Fluent Emoji** (3D pictures) — MIT License, Copyright (c) Microsoft
  Corporation. https://github.com/microsoft/fluentui-emoji. The images used are
  in `scripts/decks/emoji/` and ship with each deck in `summary/img/` and
  `report/img/` together
  with the licence (`LICENSE-fluent-emoji.txt`).
- **Inter** and **Plus Jakarta Sans** via Fontsource (`@fontsource-variable/*`)
  — SIL Open Font License 1.1. Embedded in each deck's `deck.css` so the decks
  work offline.
