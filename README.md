# THE WORLD TODAY — Friday 4 December 2026

[![news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/c/news-image-20261204/?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/Auuuaa/news-image-20261204-entry/rank.svg)](https://make.fun/c/news-image-20261204/leaderboard/?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/Auuuaa/news-image-20261204-entry/reward.svg)](https://make.fun/c/news-image-20261204/?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261204)

A code-drawn newspaper front page summing up the world's news of **Friday 4 December 2026** in one image.

**Lead story:** Kyiv mourns — Friday 4 December is declared a day of mourning in the Ukrainian capital after a missile hit the roof of the Oazis shopping mall in a third straight day of daytime attacks.

**Also today (16 stories in all):** the UAE quits the Sudan Quad; the UN seeks $2.8bn to fight famine in the Horn of Africa; India passes its women's reservation bills; a 5.5 quake hits Turkey; Gukesh draws Game 7 of the World Chess Championship; Nvidia is grilled in the US Senate; the strongest El Niño on record peaks; Norway ousts the Nobel Peace Prize chief; Kim ends his China visit; a Gaza storm kills a child; Hasina plans her return to Bangladesh; Bad Bunny tops Spotify 2026; a robot solves a Rubik's Cube in 0.08 seconds; China sets humanoid-robot rules; the Fort Hood execution is set.

## How it works

`main.ts` (Node 22, standard library only) draws the whole front page pixel by pixel — masthead, lead story with a code-drawn illustration of the Kyiv skyline, story grid and sport/culture/tech strip — with a built-in 5×7 bitmap font, encodes it as a 1024×1024 PNG, and writes it to `/output/entry.png`. No network, no files read at run time: every story is hard-coded from the day's reporting.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Referral

Referral code: `j8zsssgk`
