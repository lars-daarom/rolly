# Rolly

Een 3D-pinballgame in een tuin, voor iPhone en iPad. Rolly is een pissebed die zich oprolt tot bal. Wek de tuin, versla Bufo de pad en speel door naar de volgende tuin.

Gebouwd met Babylon.js. De modellen en het licht komen uit Blender, de physics en alle geluiden zijn eigen code.

## Wereld 1: De Lichtjestuin

Bufo de pad slokt alle vuurvliegjes op en het wordt donker in de tuin. Rolly haalt ze terug, en met elk level wordt de tuin lichter. Bufo blijkt bang in het donker en mag één lichtje houden. Daarna neemt iemand de maan mee.

## Wereld 2: De Maanboom

Pica de ekster heeft de maan. Iedereen denkt dat ze steelt, maar ze denkt dat de maan haar ei is. Bufo spuugt Rolly de oude eik in, en het rare steentje dat meerolt blijkt het echte ei. Bufo geeft zijn eigen lichtje aan het kuiken.

Wereld 2 gaat open na level 12 van wereld 1. Om te testen: houd op de kaart de titel anderhalve seconde ingedrukt, dan staan alle levels open.

## Online zetten

`docs/` bevat de speelbare versie. Zet in GitHub onder Settings, Pages de bron op branch `main` en map `/docs`.

## Ontwikkelen

```sh
npm install
npm run dev      # lokaal spelen
npm run build    # bouwt naar docs/
```

| Map | Inhoud |
| --- | --- |
| `src/physics.js` | Balgedrag, flippers en regenpijp |
| `src/main.js` | Spelregels, bediening en menu's |
| `src/levels.js` | De 24 levels van beide werelden en de volgorde van het verhaal |
| `src/scene.js` | 3D-weergave, camera en lampjes |
| `src/audio.js` | Muziek en geluid |
| `art/layout.py` | Indeling van de tafel, gedeeld door Blender en het spel |
| `art/*.py` | Blender-scripts voor tafel, figuren, logo en icoon |

## Art opnieuw maken

Vraagt Python 3.13 met `bpy`, `numpy`, `scipy` en `pillow`.

```sh
cd art
python3 layout.py && python3 chars.py && python3 table.py 1 && python3 renders.py all && python3 panels.py
python3 layout2.py && python3 chars2.py && python3 table2.py .8 && python3 panels2.py
cd .. && python3 art/pack.py && python3 art/finish.py && npm run build
```

Lettertypen: Lilita One en Baloo 2 (SIL Open Font License).
