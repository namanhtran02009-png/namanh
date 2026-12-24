# Clawd: four new worlds (v3)

Same character and timeline as `../clawd-video`, with four original worlds: Dong Son drum, 8-bit game, paper-cut Ha Long, star body / black hole.
`core.js` and `render.js` are shared with `../clawd-video`.

    python3 music.py out/music.wav
    PAGE=$PWD node ../clawd-video/render.js out/clawd-v3.mp4 60          # full film
    PAGE=$PWD node ../clawd-video/render.js --shots out/shots 6.5 21.9   # stills
