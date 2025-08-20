# LexiMulti — Static EN→BN/HI/UR Dictionary 

Host this on GitHub Pages.

## Folder structure
- `index.html`, `style.css`, `script.js`: site
- `admin.html`: browser CSV→JSON tool to build `data/*.json`
- `data/`: per-letter JSON files (`a.json` … `z.json`)
- `tools/build.py`: offline CSV→JSON builder

## Quick start
1. Push this folder to a GitHub repo.
2. Enable **Settings → Pages → Deploy from Branch** (`/root`).
3. Visit: `https://<username>.github.io/<repo>/`

## Add your full data
Option A (browser): Open `admin.html`, paste CSV (`word,bangla,hindi,urdu`), click **Build JSON**, download zip and put files into `/data` (replace demo files).  
Option B (offline): Prepare `all.csv` then run `python3 tools/build.py all.csv -o data` and commit.

## Notes
- Works fully client-side; no server needed.
- Search is instant within the selected letter; pagination keeps it fast.
- Service worker caches the shell for quick loads/offline.
