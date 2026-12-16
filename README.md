# Echoes in the Cities

Questa cartella contiene il sito aggiornato del progetto Personal Project Web di Elisava.

## File del sito

- `index.html` — landing page, mappa interattiva e galleria
- `style.css` — stile e animazioni responsive
- `script.js` — globo, ricerca città, ricordi di Barcellona e galleria
- `assets/gallery/` — le dieci immagini usate dal sito

Per vedere il sito in locale, avvia `node dev.js` in questa cartella e apri `http://127.0.0.1:8765/` (in alternativa, `npm start`). Tieni il server attivo: quando salvi una modifica a HTML, CSS, JavaScript o alle immagini, l'anteprima nel browser si aggiorna automaticamente. Anche `server.js` e `.env` vengono riavviati automaticamente. Per riaprire direttamente il modulo Add a Memory usa `http://127.0.0.1:8765/index.html?addPin=1`. Il server locale gestisce le ricerche live Spotify e luoghi.

## Attivare i suggerimenti Spotify

La ricerca live usa il catalogo Spotify Web API tramite il server in `server.js`. Per cercare canzoni e artisti non serve collegare il tuo account Spotify personale: serve un'app Spotify Developer.

1. Crea un'app nel [Spotify Developer Dashboard](https://developer.spotify.com/dashboard).
2. Nelle impostazioni dell'app copia il Client ID e il Client Secret.
3. Apri `.env` e incolla i valori dopo `SPOTIFY_CLIENT_ID=` e `SPOTIFY_CLIENT_SECRET=`.
4. Riavvia `node dev.js` e digita almeno due caratteri nel campo della canzone.

Il file `.env` è escluso da Git e le credenziali restano sul server, non nel browser. Spotify aggiorna nel tempo i requisiti di accesso; controlla la fascia dell'app nel Developer Dashboard. Nella fascia Personal attuale l'app è pensata per uso personale/non commerciale, richiede Premium al proprietario e consente l'accesso al proprietario più cinque utenti aggiunti. L'uso da parte di tutti richiede l'accesso Business approvato da Spotify. Senza credenziali si può comunque scrivere liberamente canzone e artista, ma i suggerimenti live non sono disponibili.

I suggerimenti live dei luoghi usano Photon, un servizio di ricerca basato su OpenStreetMap. Il server demo è indicato per ricerche occasionali e non garantisce disponibilità; per un sito pubblico con più traffico, configura un'istanza Photon dedicata o un provider di geocodifica con un piano adatto.

Per pubblicare le ricerche Spotify e dei luoghi online, il server va ospitato su un servizio backend. GitHub Pages da solo ospita file statici e non esegue `server.js`; conserva i segreti come variabili private del servizio di hosting, mai nei file pubblici del sito. Il sito può restare su GitHub Pages e usare un backend separato.

## Visibilità dei pin

Nel modulo si può scegliere tra Public e Private. Il server mostra i pin pubblici a tutti e i pin privati soltanto al browser che li ha creati. L’identità è conservata in un cookie del browser. Se il cookie viene cancellato, i pin privati non sono recuperabili da quel browser.

Per condividere i pin tra utenti serve un hosting che esegua `server.js` e conservi in modo persistente il file `.pin-store.json`. GitHub Pages serve solo file statici, quindi non abilita la condivisione. Il file dei pin e le credenziali sono esclusi da Git.

## Pubblicazione su GitHub

Le modifiche locali non si sincronizzano automaticamente con GitHub. Per pubblicarle, carica o invia con commit e push i file aggiornati di questa cartella, inclusa `assets/gallery/`. La sorgente di GitHub Pages deve puntare a una cartella che contenga `index.html`; se il repository mantiene `Projecte-Inicial-main/` come sottocartella, configura la pubblicazione per usare quella cartella.

Il globo mostra una selezione internazionale di capitali e città principali. Barcellona contiene dieci ricordi dimostrativi; le mappe delle altre città sono schematiche.
