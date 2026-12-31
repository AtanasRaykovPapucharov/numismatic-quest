# Coin forge

Generates every coin image and engraved plate in `public/coins` and `public/plates`.

    npm install
    pip install numpy scipy pillow playwright && playwright install chromium
    OUT=../../public/coins python3 forge.py            # all coins, or: python3 forge.py athens-owl
    python3 plates.py                                  # writes ./plates, copy to ../../public/plates

`coins.py` describes each side as relief layers (SVG fragment, height, bevel radius). `forge.py` turns them into a height
field, adds flan irregularity, wear, scratches and patina, then saves a lit image (`.webp`) and a normal map (`-n.jpg`)
for the lamp viewer. Chinese lettering needs the Noto Serif CJK TC font, Greek falls back to FreeSerif.

Some motifs use icons from game-icons.net (Lorc, Delapouite and contributors), CC BY 3.0.
