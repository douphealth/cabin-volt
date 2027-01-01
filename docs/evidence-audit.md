# Evidence audit — 17 November 2026

45 source records were retrieved or attempted. HTTP success does not establish rule accuracy. Eight supporting passages were inspected; remaining applicability and inaccessible documents are explicitly unresolved. Legacy review dates remain inherited. Retrieval hashes identify responses only and are not approved rule snapshots.

## Confirmed corrections

- Emirates publication is 8 August 2025; policy effective date is 1 October 2025. Existing one-bank, strictly-under-100-Wh rule is supported.
- UK CAA supports the March 2026 two-bank distinction: bank recharging prohibited, using it for devices discouraged; airline bans remain separate. ICAO direct page was blocked.
- Anker manufacturer requires unit confirmation for five listed models.
- Xiaomi specification confirms 74 Wh rated energy, but not recall scope.
- UK Belkin model advisory remains separate from unverified US serial eligibility.
- Singapore and Sky Angkor passages support recorded carrier conditions.
- Nepal carrier notice is available, but the primary DGCA document remains unreviewed; retain an attributed precaution, not independently confirmed regulatory certainty.

## Second pass — 17 November 2026

Retried every unreviewed source; 35 of 45 now have an inspected supporting passage. 8 remain needs-review (DGCA primary circular, Mobikins secondary/carrier notices, Air India redirect, Safety Korea navigation-only page, IndiGo count/approval, Turkish, Vueling, Delta) and 2 remain unavailable (Wizz Air 403, Air France DNS failure).

- **Corrected:** Lufthansa power banks are capped at 100 Wh (two per passenger); the 100–160 Wh approval path applies to devices, not power banks.
- **Noted, kept precautionary:** easyJet grants automatic approval up to 160 Wh; the checker still asks over-100 Wh travelers to confirm.
- All ten CPSC recall scopes (models, serial prefixes, seller channels, dates) match the registry.

## Third pass — 25 December 2026

Read again: ICAO, FAA PackSafe, UK CAA, both IATA extracts for 2027, easyJet, Scoot, Etihad, Qantas, Vietnam Airlines, Air Seoul and Sky Angkor. New records: EASA advice for passengers, Air Seoul notice of 24 December 2026, Sky Angkor carry-on rules, CPSC recall of the HALO Lipstick power banks. Totals: 51 source records, 41 with a reviewed passage, 8 needs-review, 2 unavailable.

- **Corrected:** Qantas now gives 100 Wh per power bank, not 160 Wh. Its page contradicts itself: the notice at the top prohibits larger ones from 1 January 2027, the section "Power bank - not exceeding 100Wh" does not permit them at all. The site shows both passages and says "ask Qantas".
- **Corrected:** Air Seoul (from 1 January 2027) and Sky Angkor publish limits: two power banks, 100 Wh.
- **Corrected:** Wizz Air, Air France and IndiGo limits come from an older record. No page shows them as checked any more.
- **Not read again:** AEGEAN, Ryanair, Emirates, Qatar Airways, British Airways, Lufthansa, KLM, Singapore Airlines, Korean Air, IndiGo, Wizz Air, Air France, Vueling and Delta refuse automatic reading. Their check date stays 17 November 2026 (`notReadAgain` in `src/data/evidence-audit.json`). The Turkish Airlines page answered without readable text.
- CPSC recall data: of all recalls published since 28 October 2026, HALO Lipstick is the only new one for power banks. Other countries were not searched.

## Fourth pass — 31 December 2026

- Recalls: every power bank recall since 2022 in the public recall data of the US CPSC (saferproducts.gov REST API) was compared with the registry. 21 missing models were added, and `e33a` now names both sellers (Casely and Flaunt). Not added: other countries' recalls (Health Canada, ACCC, EU Safety Gate) and older giveaway items without a model number.
- Airlines: 20 carriers were added and Delta and Air France were read again. A record is `reviewed` only when the quoted passage was found word for word in the text of the airline's own page. Pages that refuse automatic reading (among them ANA, JAL, United, Southwest, Turkish, Air Canada) were not added.
- 100 Wh: texts no longer offer airline approval for 100–160 Wh, because the IATA rules forbid larger power banks from 1 January 2027. Where an airline page still described approval on the day it was read, its record says so.
- National rules: China, South Korea, Japan, Hong Kong, the UK CAA and the TSA were added as sources for `/countries`.
- Titles and descriptions carry no year, so they stay true without a yearly edit.

## Fifth pass — 1 January 2027

The twelve airline records still dated 17 November 2026 were tried again. Seven were read on the airline's own page: three by automatic reading, with every quote compared word for word with the page text, and four opened in a browser on 1 January 2027 because they could not be read automatically. Those four carry no retrieval hash.

- **Read automatically:** Ryanair is unchanged. Singapore Airlines no longer describes approval for 100–160 Wh: its page now says power banks above 100 Wh are not allowed on board. That page gives no publication date, so the older one was removed from the source record. Vueling has its own page on power banks with limits that were unknown here: two per passenger, 100 Wh each, cabin only, not in the overhead compartments, no use and no charging on board. The source now points to that page.
- **Opened in a browser:** KLM and Emirates are unchanged. British Airways is unchanged, and its storage rule was added. IndiGo's limit of two is now confirmed. Its page allows up to 160 Wh and describes no approval, so the record says `ask`, uses the IATA limit of 100 Wh and stays `partial`.
- **Not read again:** AEGEAN, Korean Air, Lufthansa, Qatar Airways (403) and Wizz Air (403 and a CAPTCHA) refuse automatic reading. Nothing was done to get around this, and their check date stays 17 November 2026.
- Both IATA extracts for 2027 were opened again and still say the same: no power bank over 100 Wh, no more than two.
- Airline pages no longer count approval routes "in 2026" but those that an airline's page still described when it was last read.

## Inventory (first pass)

| Source | Retrieval | Audit status |
|---|---|---|
| icao | 403 | unavailable |
| faa | 200 | reviewed |
| cpsc_anker_2025 | 403 | unavailable |
| anker_2025 | 200 | reviewed |
| cpsc_anker_1263 | 403 | unavailable |
| cpsc_anker_2024 | 403 | unavailable |
| cpsc_iniu | 403 | unavailable |
| cpsc_belkin | 403 | unavailable |
| cpsc_newdery | 403 | unavailable |
| cpsc_casely | 403 | unavailable |
| cpsc_charmast | 403 | unavailable |
| cpsc_poppy | 403 | unavailable |
| cpsc_haiara | 403 | unavailable |
| xiaomi_recall | 200 | needs-review |
| xiaomi_specs | 200 | reviewed |
| safetykorea_pantone | timeout | unavailable |
| nepal_mobikins | 200 | needs-review |
| mobikins_news | 200 | needs-review |
| aegean | 403 | unavailable |
| ryanair | 403 | unavailable |
| emirates | 200 | reviewed |
| qatar | timeout | unavailable |
| ba | 200 | needs-review |
| easyjet | 200 | needs-review |
| scoot | 403 | unavailable |
| indigo | timeout | unavailable |
| vietnam | 200 | needs-review |
| airseoul | 403 | unavailable |
| skyangkor | 200 | reviewed |
| uk_belkin | 200 | reviewed |
| airindia_mobikins | timeout | unavailable |
| uk_caa | 200 | reviewed |
| lufthansa26 | 403 | unavailable |
| klm26 | timeout | unavailable |
| sia26 | 200 | reviewed |
| qantas26 | 200 | needs-review |
| etihad26 | timeout | unavailable |
| wizz26 | 403 | unavailable |
| korean26 | 403 | unavailable |
| airfrance26 | timeout | unavailable |
| vueling26 | 403 | unavailable |
| delta26 | 200 | needs-review |
| turkish26 | timeout | unavailable |
| cpsc_api | 403 | unavailable |
| hcdata | 200 | needs-review |

## Review and release rules

Every model source, airline source and update source must resolve to a registry record. Published restrictions require reviewed applicability before launch certification; retained legacy restrictions are not silently removed because retrieval failed. Do not update production rules from HTTP success, extracted keywords or an AI summary. Compare exact scope, issuer, dates and unit conditions; preserve prior dataset versions.

## Open dependencies

Primary DGCA notice; blocked CPSC/airline notices; dynamic-page review; all remaining record-level rule applicability; named publisher/editor and correction destination; hosting-log retention and deployed verification. Later phases cannot be declared complete while these remain unresolved.
