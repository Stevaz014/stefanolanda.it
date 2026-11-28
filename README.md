# stefanolanda.it

Sito web personale di **Stefano Landa** ([https://stefanolanda.it](https://stefanolanda.it)):
- **Fotografia:** collegamento al photostream ufficiale su [Flickr (`stevaz`)](https://www.flickr.com/photos/stevaz/)
- **Progetti & Codice:** sincronizzazione dinamica dei repository pubblici di [`@Stevaz014`](https://github.com/Stevaz014) tramite GitHub API (con fallback statico immediato)
- **Podcast:** *Sciarpa Blucerchiata a Bergamo* (in arrivo)

## Struttura del progetto

- `index.html` — Pagina principale semantica e SEO-ready
- `styles.css` — Design moderno con tema scuro/chiaro, griglia Bento responsive e dettagli blucerchiati
- `script.js` — Toggle tema, animazioni leggere e caricamento automatico dei progetti GitHub
- `CNAME` — Configurazione dominio personalizzato `stefanolanda.it` per GitHub Pages
- `.nojekyll` — Pubblicazione statica diretta su GitHub Pages
- `404.html` — Pagina di cortesia per URL non trovati

## Configurazione DNS su Hostinger (per GitHub Pages)

Nel pannello **Hostinger → Domini → `stefanolanda.it` → DNS / Nameserver**, imposta questi record (rimuovendo eventuali vecchi record `A` o `AAAA` su `@` che puntavano all'hosting WordPress):

| Tipo | Nome (Host) | Punta a / Valore | TTL |
| :--- | :--- | :--- | :--- |
| `A` | `@` | `185.199.108.153` | 3600 (o Default) |
| `A` | `@` | `185.199.109.153` | 3600 |
| `A` | `@` | `185.199.110.153` | 3600 |
| `A` | `@` | `185.199.111.153` | 3600 |
| `CNAME` | `www` | `stevaz014.github.io` | 3600 |

Poi su GitHub vai in **Settings → Pages**:
1. Sotto **Build and deployment**, scegli **Deploy from a branch** → branch `main` → cartella `/ (root)` → **Save**.
2. Sotto **Custom domain**, verifica che sia presente `stefanolanda.it` e, una volta propagati i DNS, spunta **Enforce HTTPS**.
