# Galerici: Underpriced Used Car Finder

A data project that flags used-car listings priced clearly below **truly comparable** cars, so a dealer can spot deals quickly. It includes the analysis, a measured accuracy test on synthetic data, a demo marketplace site and a live feed that sends deal alerts to Telegram.

![App screenshot](docs/screenshot.png)

**At a glance**

- Per-car comparables, with prices adjusted for year and mileage differences
- Accuracy measured on 4,000 synthetic listings with planted deals: **43% precision, 81% recall** (up from 25% / 76% before the price adjustment)
- Demo site (Next.js + TypeScript + Tailwind) with filters, damage diagram and a comparables card for every listing
- Live feed: a new synthetic listing every few seconds; deals trigger a Telegram message

## The problem

Used-car dealers ("galerici") scan hundreds of listings to find cars they can buy below market value. A simple "cheaper than average" check produces false alarms: a car is often cheap because it has high mileage or heavy bodywork repairs, not because it's a bargain.

This project compares each car **only with cars that are genuinely like it**, then flags it as a deal (**FIRSAT**) only if it's priced meaningfully below them.

## How it works

### 1. Damage score

Each of the 13 body parts in a listing's damage diagram is scored by part type and condition:

| Part type | Original | Local paint | Painted | Replaced |
|---|---|---|---|---|
| Bolted (hood, doors, front fenders, trunk lid) | 0 | 1 | 2 | 3 |
| Welded (roof, rear quarter panels) | 0 | 2 | 3 | 6 |
| Bumpers | 0 | 0 | 0.5 | 0.5 |

The total gives a damage range: **0 Clean**, **1–3 Light**, **4–8 Moderate**, **9+ Heavy**.
Cars with a severe-damage record or chassis/airbag damage form a separate group and are never compared with normal cars.

### 2. Comparables (per car)

For each listing, a comparable must have:

- the same make, series, engine, trim, body type, fuel and gearbox
- mileage within **±40,000 km** and model year within **±3 years**
- the same damage range and damage group

The car itself is excluded from its own comparables.

**Price adjustment.** A comparable that is a year older or has more mileage is naturally cheaper. Before taking the median, each comparable's price is moved to the car's own year and mileage, using percentage effects fitted per model (make + series) on the listings themselves:

`log(price) = a + b·year + c·(km / 10,000) + d·damage score`

For example, if a model gains about 4% in value per newer model year, a comparable one year older has its price raised by about 4%. Models with fewer than 10 listings are not adjusted.

### 3. Decision rule

- Fewer than **3** comparables → *Not enough comparables* (no verdict).
- Price at least **5%** below the comparables' adjusted median → **FIRSAT** (deal).
- Otherwise → *Normal*.

## Results so far

On 59 manually collected listings (target group: Fiat Egea 1.4 Fire Urban Plus, sedan, petrol, manual):

- 33 listings had enough comparables for a verdict
- **2 were flagged as FIRSAT** (5.6% and 7.3% below their comparables' adjusted median)

With the first 32 listings only 4 cars got a verdict, so more data was collected first. Two cars that looked like deals under the earlier, unadjusted method (5.2% and 8.8% below) are now *Normal*: most of their lower price is explained by being older or having more mileage than their comparables.

## Measuring accuracy with synthetic data

Real listings can't tell us which cars are *truly* underpriced, so the method can't be scored on them. To measure it, the project includes a **synthetic data generator**. **Synthetic listings are not real**; they are clearly marked in the data and in the app.

1. `katsayi_cikar.py` fits how price changes with year, mileage and damage on the real listings (per 10,000 km: −0.86%, per damage point: −1.24%, unexplained spread: ~3.8%).
2. `sentetik_uret.py` generates 4,000 listings across 11 models, from Fiat Egea and Renault Clio to BMW 3 Series, Ford Mustang and Mazda MX-5, using those effects plus assumed base prices and depreciation. A fixed seed makes it reproducible.
3. About 8% of listings are deliberately priced 5–15% below market and labelled `gercek_firsat = 1` (hidden from the method).
4. `dogruluk_olc.py` runs the comparables method and compares its verdicts with the labels.

### Comparing method versions (`yontem_karsilastir.py`)

| Version | Got a verdict | Correct alerts | False alerts | Precision | Recall |
|---|---|---|---|---|---|
| A: ±20k km, ±2 years, plain median (original) | 44% | 100 | 305 | 25% | 76% |
| B: ±1 year | 31% | 81 | 141 | 36% | 79% |
| C: price-adjusted, ±20k km, ±2 years | 44% | 106 | 164 | 39% | 81% |
| **D: price-adjusted, ±40k km, ±3 years (current)** | **71%** | **180** | **242** | **43%** | **81%** |

The original method treated every comparable within ±2 years as equal, although a 2-year-newer car is worth noticeably more; that created most of the false alerts. Adjusting each comparable's price removed that bias, which also allowed a wider window, so far more cars get a verdict.

### Threshold trade-off (current method)

| Threshold | Correct alerts | False alerts | Missed | Precision | Recall |
|---|---|---|---|---|---|
| 3% | 200 | 540 | 22 | 27% | 90% |
| **5% (current)** | **180** | **242** | **42** | **43%** | **81%** |
| 7% | 157 | 93 | 65 | 63% | 71% |
| 10% | 104 | 13 | 118 | 89% | 47% |

Bigger discounts are caught more often: 62% of 5–8% deals, 86% of 8–11%, 93% of 11–15%. A dealer who wants fewer, surer alerts can raise the threshold to 7%.

**Caveat:** the synthetic prices follow the same "percentage per year / per km" shape that the adjustment assumes, so the gain on real data is likely smaller. The direction is still right: ignoring a 2–3 year age gap is a clear source of error.

## Design decisions

| Approach | Why it was not chosen |
|---|---|
| Fixed mileage bins (e.g. 100–150k) | Boundary problem: 149k and 151k km cars never get compared. |
| k-nearest neighbours | Needs km and damage score on one scale; weights would be arbitrary. |
| Regression | Not reliable with this little data. |

| Porting the comparables logic to TypeScript for the site | Two implementations could drift apart; the site reads results computed by `emsal_analiz.py`, so they always match. |

**Why the per-car window:** with the earlier method, a 195,000 km, heavily repaired car was wrongly flagged as a deal. Comparing it only with similar cars removed this false alarm.

**Why adjust prices instead of narrowing the window:** narrowing to ±1 year cut false alerts but also cut the number of cars that get a verdict (44% → 31%). Adjusting prices fixed the bias and allowed a wider window (verdicts 44% → 71%).

## Demo site and live feed

`site/` is a demo marketplace called **Utku'dan** (Next.js, TypeScript, Tailwind, shadcn/ui structure). Every page is labelled as synthetic demo data.

- Listing grid with filters (make, series, fuel, gearbox, city, damage, verdict, price) and sorting
- Listing page: per-model vector drawing instead of photos, clickable paint/replacement diagram with damage points, and a comparables card (deal / normal / overpriced, % vs adjusted median, links to each comparable)
- Home page: an interactive glass-effect title and a self-refreshing "latest listings" section

`canli_akis.py` simulates a live market: every few seconds it generates a listing, evaluates it with `emsal_analiz.py`, adds it to the site, and sends a Telegram message when it is a deal. The bot token lives in `.env`, which is git-ignored.

**No real photos are used:** listing photos belong to their owners and can show licence plates and people, so the site draws a representative vector car per model instead.

## Data

- **No scraping.** Listings were collected manually from public listing pages, entered into a structured sheet (34 columns, dropdowns for every categorical field).
- `ornek_ilanlar.csv` is an **anonymised sample**: listing numbers, dates and free-text descriptions are removed. The app uses it automatically when `ilanlar.csv` is not present.

### Data quality issues found

Manual entry surfaced real inconsistencies in listings:

- Listing says *Hatchback*, photos show a sedan.
- Damage diagram says *clean*, description mentions a local repair.
- Listing field says 2018, title says 2020.
- Hail damage mentioned in text but invisible in the damage diagram.

Each was resolved by a documented rule (photos and description over form fields) and noted in the data.

## Run it

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Command-line report
python3 emsal_analiz.py ornek_ilanlar.csv

# Synthetic data and accuracy report
python3 sentetik_uret.py
python3 dogruluk_olc.py sentetik_ilanlar.csv

# Compare method versions (about 1 minute)
python3 yontem_karsilastir.py

# Streamlit app (switch between real and synthetic data in the sidebar)
streamlit run app.py

# Demo site
python3 site_verisi.py            # writes site/data/ilanlar.json
cd site && npm install && npm run dev

# Live feed + Telegram (needs TELEGRAM_TOKEN in .env)
python3 canli_akis.py --test-mesaji
python3 canli_akis.py
```

## Project structure

| File | Purpose |
|---|---|
| `ilk_analiz.py` | Number parsing, damage score, damage range |
| `emsal_analiz.py` | Comparables search and decision rule (settings at the top) |
| `app.py` | Streamlit app: deal list, filters, comparables for a selected car |
| `ornek_ilanlar.csv` | Anonymised sample data |
| `katsayi_cikar.py` | Fits price effects (year, km, damage) on real listings |
| `sentetik_uret.py` | Generates synthetic listings with labelled deals |
| `dogruluk_olc.py` | Precision / recall of the method on synthetic data |
| `yontem_karsilastir.py` | Compares method versions A–D on synthetic data |
| `site_verisi.py` | Runs the method on synthetic listings and writes the site's data |
| `canli_akis.py` | Live listing feed with Telegram deal alerts |
| `site/` | Next.js demo marketplace |

## Out of scope / next ideas

- Repair cost estimation (dealers already know this)
- Salvage and damaged-car modules (parked)
- Keyword detection in descriptions ("urgent sale", "hail damage", "modified"), price-drop alerts
- Automated tests and CI for the comparables logic
