# Sorgenti della scena 3D

- `story3d.js`: scena Three.js (la "&" d'oro, le tessere cliccabili, i raggi). Il file servito è `assets/story3d.js`, ottenuto così:
  `npm i three esbuild && npx esbuild _sorgenti/3d/story3d.js --bundle --minify --format=esm --target=es2020 --outfile=assets/story3d.js`
- `amp-data.js`: contorno della "&" estratto dal Bodoni Moda corsivo del sito.
- `tilt.js`: sorgente di `assets/tilt.js` (schede inclinate verso il puntatore).
- Le pagine ricevono menù, home e stile 3D da `_sorgenti/tred.py`, che `build.py` richiama alla fine.
- `sym-data.js`: contorni dei simboli % § ÷ @ € (Bodoni Moda 500), estratti con `simboli.py`.
  Gli altri simboli (globo, istogramma, bilancia, orologio) sono costruiti in `story3d.js`.
- `im-data.js`: lettere I e M del monogramma centrale (Barlow Condensed 600, il carattere del logo), estratte con `lettere.py`.
