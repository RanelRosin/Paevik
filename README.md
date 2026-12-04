# Päevik

**Päevik on lihtne trennipäevik telefoni jaoks.** Paned kirja, mida jõusaalis tegid, ja näed, kuidas aja jooksul arened.

- **Oma kavad:** koosta trennipäevad, näiteks „Jalapäev“, koos harjutuste, seeriate ja kordustega.
- **Nädalaplaan:** vali kavale nädalapäevad (nt E ja R). Avalehel näitab kaart „Täna plaanis“ tänast kava koos nupuga „Alusta“.
- **Trenni ajal:** märgi seeriad tehtuks. Raskused täidetakse eelmise korra järgi ja puhkuse taimer käivitub ise.
- **Areng:** näed ajalugu nädalate kaupa, iga harjutuse graafikut ja isiklikke rekordeid.
- **Kustutamine:** trenne ajaloost ja isiklikke rekordeid saab kustutada („Muuda“ → prügikast). Mõne sekundi jooksul saab kustutamise tagasi võtta.

Kontot ega serverit pole: kõik andmed on ainult sinu telefonis ja rakendus töötab ka ilma internetita.

## iPhone'i versioon

Päevik on veebirakendus, mille saab lisada iPhone'i avakuvale. App Store'i see ei vaja.
Tehtud prototüübist („Päevik prototüüp“, seisuga 4.12.2026 11:07): ainult mobiilivaade täisekraanil, ilma tahvli ja peegelduseta.

- Ajalugu algab tühjalt. Kolm näidiskava (Jalapäev, Ülakeha, Kodutrenn) jäävad alles, neid võib muuta või kustutada.
- Andmed on **ainult telefonis** (brauseri mälus). Keegi teine neid ei näe, ka siis, kui leht on avalik.
- Pärast esimest avamist töötab ka **ilma internetita** (`sw.js` salvestab failid telefoni).

## Failid

| Fail | Mis see on |
|---|---|
| `index.html` | rakenduse leht (ainult mobiilivaade) |
| `app.js` | rakendus (prototüübist, tahvel ja peegeldus eemaldatud) |
| `styles.css` | kujundus, sama mis prototüübis |
| `phone.css` | iPhone'i erisused: täisekraan, sälk ja kodurida, 16 px sisestusväljad |
| `manifest.webmanifest` | avakuva nimi, värvid ja ikoonid |
| `sw.js` | salvestab failid telefoni, et rakendus töötaks ilma internetita |
| `icons/` | avakuva ikoonid |
| `fonts/` | Fraunces ja Inter (SIL Open Font License, litsentsid failides `OFL-Fraunces.txt` ja `OFL-Inter.txt`) |

## Avaldamine (GitHub Pages)

1. GitHubis: **New repository**, nimi näiteks `paevik`, **Public**, **Create repository**.
2. **uploading an existing file**: lohista sinna kõik selle kausta failid ja kaustad (mitte kausta ennast), siis **Commit changes**.
3. **Settings → Pages → Deploy from a branch → `main` / `(root)` → Save**.
4. Umbes minuti pärast on rakendus aadressil `https://<kasutajanimi>.github.io/paevik/`.

## iPhone'i lisamine

1. Ava aadress **Safaris**.
2. **Jaga → Lisa avakuvale**, jäta „Ava veebirakendusena“ sisse, **Lisa**.
3. Ava rakendus üks kord **avakuva ikoonilt**, kui telefon on internetis.
4. Proovi: lülita sisse lennukirežiim ja ava rakendus. Kui see avaneb, on kõik korras.

## Uuendamine

1. Muuda faile.
2. Suurenda `sw.js` failis numbrit `VERSION` (1 → 2 → 3 ...). Muidu jääb telefoni vana versioon.
3. Laadi muudetud failid GitHubi üles.
4. Telefonis ava rakendus internetis olles, sulge see täielikult (pühi üles) ja ava uuesti.

Trenniandmed jäävad uuendamisel alles.

## Hea teada

- Kui kustutad ikooni avakuvalt, **kustuvad ka trenniandmed**.
- Kui telefon on lukus, ei anna puhkuse taimer heli ega vibratsiooniga märku, sest iOS ei luba seda veebirakendustele.
  Kui rakenduse uuesti avad, näitab taimer õiget aega.
- Arvutis proovimiseks võib `index.html`-i lihtsalt topeltklõpsuga avada. Ilma internetita töö (sw.js) käib ainult https-aadressil.
