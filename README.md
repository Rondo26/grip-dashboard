# Grip — persoonlijk financieel dashboard

Nederlandstalig webapp-project om je persoonlijke financiën te beheren: inkomen, uitgaven,
budgetten, rekeningen en spaardoelen, in één overzichtelijk dashboard.

Gebouwd met **Vite + React + TypeScript**. Grafieken zijn zelfgebouwde SVG-componenten —
geen chartbibliotheek nodig. Alle data wordt lokaal in de browser opgeslagen (localStorage).

## Functionaliteit

- **Overzicht** — KPI-kaarten (totale balans, inkomen, uitgaven, spaarquote) met trend
  ten opzichte van de vorige maand, balansontwikkeling, budgetvoortgang, doelen en
  recente transacties.
- **Transacties** — zoeken, filteren op maand/categorie/soort, toevoegen/bewerken/
  verwijderen via een formulier, CSV importeren en exporteren, automatische
  categorisering op basis van trefwoordregels.
- **Kasstroom** — inkomen versus uitgaven per maand (staafdiagram), uitgaven per
  categorie (ringdiagram), inkomstenbronnen en grootste posten.
- **Rekeningen** — saldi per rekening en saldoontwikkeling over de laatste 6 maanden.
- **Budget** — maandelijks budget per categorie met voortgangsbalken, waarschuwingen
  bij bijna-overschrijding en meldingen bij overschrijding.
- **Doelen** — spaardoelen met progressring, streefdatum en benodigd bedrag per maand.
- **Instellingen** — licht/donker thema, categorieën beheren, trefwoordregels,
  JSON-backup exporteren/importeren, demogegevens herstellen.

Bij de eerste start wordt realistische demogegevens geladen (6 maanden transacties).
Je kunt deze altijd vervangen via *Instellingen → Gegevens*.

## Aan de slag

```bash
npm install
npm run dev      # ontwikkelserver met hot reload
npm run build    # typecheck + productiebuild in dist/
npm run preview  # productiebuild lokaal bekijken
```

## Projectstructuur

```
src/
  components/   Layout, UI-bouwstenen, SVG-grafieken, iconen
  data/         store (React context + localStorage), demogegevens, selectors
  pages/        Overzicht, Transacties, Kasstroom, Rekeningen, Budget, Doelen, Instellingen
  format.ts     valuta-, datum- en maandhelpers
  router.ts     hash-routing
  theme.tsx     licht/donker thema
```
