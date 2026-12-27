# AMME Hair & Nails Studio

GitHub Pages servește varianta de test din rădăcină. Fiecare pagină este HTML complet, cu noindex. Păstrează acest mod pe GitHub. Pentru a regenera paginile, modifică sursele JavaScript de la rădăcină și rulează din rădăcina depozitului comenzile de mai jos. Fișierele HTML sunt generate.

```sh
node _tools/build.cjs preview
node _tools/search.cjs
node _tools/routes.cjs
python3 _tools/verify.py . preview
python3 _tools/media.py .
```

Generatorul și testele de căutare și navigare folosesc Node.js 20 sau mai recent. Verificatorul HTML necesită Python 3.10+. Pentru fișierele media sunt necesare Pillow, ffprobe și ffmpeg. `node _tools/consent.cjs` verifică acordul pentru cookie-uri și evenimentele, cu răspunsuri simulate de la Google. Pentru proba suplimentară de browser rulează `node _tools/ui.cjs` într-un mediu cu Playwright și Chromium. Testul servește doar pe localhost și nu trimite rezervări. La schimbarea fișierelor media, actualizează _tools/dimensions.json cu `python3 _tools/media.py . --write-dimensions`. La o revizie nouă schimbă și versiunea resurselor din build.cjs.

## Linkurile de programare

Pagina unui serviciu deschide `https://booking.stilio.app/<limba>/L1_ujT?serviceName=<denumirea din Stilio>`, cu serviciul deja bifat. Denumirea trebuie să fie identică cu cea din Stilio în limba respectivă, inclusiv spațiul de la final. Dacă nu se potrivește, Stilio deschide lista generală fără nicio eroare. După orice redenumire în Stilio, actualizează _tools/stilio.json și câmpurile exact și rus din content.js, apoi deschide linkul. Testul routes.cjs compară cele două fișiere, dar nu citește Stilio. AirTouch și balayage deschid consultația de coloristică. Consultația pentru vopsire într-o nuanță rămâne la telefon.

Pagina unei specialiste deschide pagina ei din Stilio. De acolo, „Programează-te” la un serviciu duce direct la calendar. Stilio nu are un link care să aleagă și specialista, și serviciul.

## Export separat pentru amme.md

```sh
node _tools/build.cjs production ../amme-export
python3 _tools/verify.py ../amme-export production
```

Exportul se face într-un director separat, curat. Include sitemap, robots și reguli 301 în _redirects. Pe o găzduire care nu interpretează _redirects, configurează aceleași trei redirecționări la server. Verifică adresele vechi cu și fără bara finală, răspunsul 301 și destinația finală cu răspuns 200. Nu activa conversia automată a tuturor adreselor .html la alte adrese fără a actualiza și URL-urile canonice. Fiecare pagină are variante în ambele limbi, legate reciproc. Adresele vechi ale aplicației cu #service și parametrul lang sunt acceptate de site.js.

### Cloudflare

wrangler.jsonc publică folderul ../amme-export ca Worker cu fișiere statice, cu html_handling „none”, ca adresele să rămână cu .html. Regulile 200 pentru / și /ru/ din _redirects sunt obligatorii, altfel prima pagină în română și cea în rusă răspund 404. Pe adresa de probă workers.dev, _headers trimite noindex. Exportul păstrează codul Search Console din pagina veche Tilda. Probă locală: `npx wrangler dev`. Publicarea se face automat la fiecare push pe ramura cloudflare, prin .github/workflows/cloudflare.yml, în contul Cloudflare al salonului.

## Măsurare

Google Analytics 4 este în analytics.js și pornește doar după ce vizitatorul apasă „Acceptă toate” sau bifează statisticile în „Setări”. Până atunci nu se încarcă nimic de la Google Analytics și nu se scrie niciun cookie. Alegerea se păstrează un an în localStorage (amme-analytics) și se poate schimba din „Setări cookie”, în subsol sau pe pagina de confidențialitate. Bara este copiată de pe liaclinic.md (text, font Onest, culori, dimensiuni). Google Ads primește conversiile prin Google Analytics doar când vizitatorul acceptă și „Statistici”, și „Reclame” (ad_storage și ad_user_data). Personalizarea reclamelor (ad_personalization) rămâne mereu refuzată, cum promite pagina de confidențialitate. Microsoft Clarity ține de aceeași opțiune, „Statistici”. Meta Pixel are opțiunea lui, „Reclame”, și pornește doar cu ea. O schimbare a opțiunilor cere creșterea lui consentVersion, ca vizitatorii să fie întrebați din nou.

Completează gaID cu ID-ul fluxului web (G-…) din proprietatea salonului. Pentru Meta Pixel completează pixelID cu ID-ul setului de date din portofoliul AMME Studio. Cât timp un ID e gol, opțiunea lui nu apare pe amme.md; dacă ambele sunt goale, nu apare nici întrebarea. Pe GitHub Pages și pe adresa de probă workers.dev întrebarea apare, dar nu se trimite nimic, ca testele să nu intre în statistici.

În GA4, la fluxul web, dezactivează „Page changes based on browser history events” din Enhanced measurement. Site-ul trimite singur page_view la fiecare pagină, altfel vizitele s-ar număra de două ori.

Microsoft Clarity (clarityID, proiectul „amme.md” din contul contact@amme.md) înregistrează vizitele și face hărți de clicuri. Pornește cu ad_Storage refuzat, iar la retragerea acordului se oprește de tot. Câmpul de căutare și rezultatele ei sunt mascate în înregistrări (data-clarity-mask), fiindcă pagina de confidențialitate promite asta. În proiect, păstrează mascarea cel puțin pe „Balanced” și cookie-urile oprite din setări: site-ul le pornește singur după acord.

Evenimente (GA4 și Clarity): amme_booking_out (ieșire spre programarea Stilio), amme_call, amme_directions, amme_message (Instagram sau WhatsApp), amme_profile (profilul Stilio), amme_service_view și amme_empty_search. Parametri: service_id și site_language. Textul căutărilor și datele de contact nu se trimit. În Meta ajung PageView, ViewContent (pagina unui serviciu), Contact (telefon, Instagram sau WhatsApp), FindLocation (hartă) și BookingClick, eveniment propriu pentru ieșirea spre Stilio. O apăsare pe programare nu înseamnă o programare confirmată în Stilio.

## La trecerea pe domeniul final

Prețurile și programul (zilnic 10:00–19:00) sunt confirmate de Stelian pe 26 decembrie 2026. Verifică legăturile, alegerea limbii și accesul crawlerelor pe domeniul final. Controlează sitemap și paginile de servicii din Search Console, apoi testează pe mobil. Publicarea de pe GitHub Pages nu schimbă domeniul amme.md.

## Pozele din pagini

Pozele de pe paginile serviciilor sunt alese în covers, iar cele de pe categorii, prima pagină și galerie în pictures (ambele în albums.js). Al doilea număr este înălțimea la care se decupează poza: 0 este sus, 100 este jos. La tunsul pentru bărbați apare salonul, pentru că nu avem încă o fotografie cu o lucrare.
