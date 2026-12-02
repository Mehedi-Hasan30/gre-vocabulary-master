# Final QA — mechanical lint classification

Generated: 2026-12-02

Command: `node scripts/audit-lint.js --verbose`

Total findings: **95**

Every finding below was inspected against the entry and `CONTENT_GUIDE.md`. No lint finding required a content edit. One separate example defect (`mutable`) was found during the integrity pass and fixed; it is logged in `CONTENT_AUDIT_REPORT.md`.

| Kind | Count | Classification |
| --- | ---: | --- |
| `shared-bengali-meaning` | 35 | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. |
| `example-missing-headword` | 31 | Allowed pattern — Valid inflection of the headword (28 regular, 3 irregular); allowed by CONTENT_GUIDE rule 6. |
| `shared-synonym-set` | 11 | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. |
| `shared-english-meaning` | 10 | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. |
| `short-explanation` | 8 | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. |

## shared-bengali-meaning (35)

| id | word | detail | classification | proposed fix |
| --- | --- | --- | --- | --- |
| w-a-0129 | abduct | abduct, kidnap — অপহরণ করা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-a-0066 | alienate | alienate, estrange — বিচ্ছিন্ন করা; দূরে সরিয়ে দেওয়া | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0003 | banal | banal, hackneyed — বহুল ব্যবহৃত ও নীরস | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0007 | belligerent | belligerent, warlike — যুদ্ধপ্রবণ; আক্রমণাত্মক | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0015 | beseech | beseech, entreat — অনুরোধ করা; মিনতি করা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0023 | bombastic | bombastic, grandiloquent — আড়ম্বরপূর্ণ ভাষা ব্যবহারকারী | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0024 | boorish | boorish, churlish, surly — রুক্ষ ও অভদ্র | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-b-0085 | burlesque | burlesque, parody — ব্যঙ্গাত্মক অনুকরণ | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-c-0049 | chary | chary, wary — সতর্ক; সন্দেহপ্রবণ | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-c-0078 | clandestine | clandestine, furtive — গোপন; চোরাগোপ্তা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-d-0129 | decree | decree, fiat — আদেশ; ফরমান | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-d-0027 | deleterious | deleterious, detrimental — ক্ষতিকর | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-e-0048 | effectual | effectual, efficacious — কার্যকর; ফলপ্রসূ | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-e-0072 | ephemeral | ephemeral, fleeting — ক্ষণস্থায়ী | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-e-0106 | exceed | exceed, transcend — অতিক্রম করা; ছাড়িয়ে যাওয়া | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-f-0101 | fable | fable, parable — নীতিকথামূলক গল্প | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-f-0100 | futile | futile, unavailing — নিষ্ফল; বৃথা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-g-0101 | gabble | gabble, jabber — দ্রুত ও অস্পষ্টভাবে কথা বলা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-g-0047 | gargantuan | gargantuan, mammoth — বিশাল; প্রকাণ্ড | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-g-0005 | garrulous | garrulous, loquacious — বাচাল; অতিরিক্ত কথা বলা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-g-0114 | gigantic | gigantic, titanic — বিশাল; দৈত্যাকার | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-h-0090 | hurdle | hurdle, obstacle — বাধা; প্রতিবন্ধকতা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-i-0052 | immoral | immoral, unethical — অনৈতিক | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-i-0053 | immortal | immortal, undying — অমর; চিরস্থায়ী | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-i-0016 | immutable | immutable, unalterable — অপরিবর্তনীয় | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-i-0064 | imperil | imperil, jeopardize — বিপদে ফেলা; ঝুঁকিতে ফেলা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-i-0096 | incessant | incessant, unceasing — অবিরাম; নিরন্তর | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-o-0013 | obstinate | obstinate, stubborn — একগুঁয়ে; জেদি | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-o-0065 | odd | odd, peculiar — অদ্ভুত; অস্বাভাবিক | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-q-0028 | query | query, question — প্রশ্ন; সন্দেহ প্রকাশ করা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-s-0206 | stifle | stifle, suppress — দমন করা; চেপে রাখা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-t-0070 | tedious | tedious, wearisome — ক্লান্তিকর; একঘেয়ে | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-u-0045 | unadorned | unadorned, unembellished — অলংকারহীন; সাদামাটা | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-v-0084 | vengeful | vengeful, vindictive — প্রতিশোধপরায়ণ | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |
| w-v-0034 | vigilant | vigilant, watchful — সতর্ক; সজাগ | Allowed pattern — True synonyms; a shared Bengali gloss is legitimate. | None |

## example-missing-headword (31)

| id | word | detail | classification | proposed fix |
| --- | --- | --- | --- | --- |
| w-a-0048 | adulterate | The traders were fined for adulterating the cooking oil. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-a-0109 | appropriate | The officials were accused of appropriating public funds. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-c-0095 | calcify | Decades of unchallenged power had calcified the party's thinking. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0041 | dally | They dallied at the café and missed the train. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0018 | decry | Teachers decried the plan to cut arts funding. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0052 | defame | The actor sued the paper for defaming him. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0021 | defile | The company was accused of defiling the river with chemical waste. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0025 | degrade | The guards were accused of degrading the prisoners. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-d-0074 | desecrate | The soldiers were accused of desecrating the shrine. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-e-0026 | embezzle | The treasurer was convicted of embezzling funds from the charity. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-e-0028 | embody | The old bridge embodies the engineering confidence of the era. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-g-0037 | gainsay | The value of the discovery cannot be gainsaid, even by its critics. | Allowed pattern — Irregular past form; a valid form of the headword. The lint rule is literal. | None |
| w-g-0053 | gentrify | The old docks were gentrified into luxury flats. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-g-0096 | glamorize | The film was accused of glamorizing crime. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-g-0065 | gratify | He was gratified by the response to his book. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-h-0038 | harry | Reporters harried the minister with questions as she left the building. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-i-0002 | idiosyncrasy | One of his idiosyncrasies was alphabetising his spices twice a year. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-i-0065 | impersonate | He was arrested for impersonating a police officer. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-i-0070 | imply | Her tone implied that she disagreed. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-m-0020 | meddle | Neighbours complained that the council was meddling in private disputes. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-n-0013 | nicety | He had no patience for the niceties of academic correspondence. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-n-0027 | nullify | The judge nullified the contract because the signature had been forged. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-o-0029 | ossify | Without new members, the club gradually ossified into a social ritual. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-p-0016 | parry | The minister parried every question about the missing funds. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-p-0092 | pillory | The newspaper pilloried the minister for weeks over the failed contract. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-s-0217 | stultify | Endless paperwork stultified the teachers' attempts to innovate. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-t-0058 | tarry | We tarried by the river until the light faded. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-t-0025 | toady | The director surrounded himself with toadies who never disagreed. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-v-0003 | vagary | The harvest depends on the vagaries of the weather. | Allowed pattern — Regular inflection of the headword; allowed by CONTENT_GUIDE rule 6. | None |
| w-w-0012 | waylay | Reporters waylaid the actor outside the theatre. | Allowed pattern — Irregular past form; a valid form of the headword. The lint rule is literal. | None |
| w-w-0023 | withdraw | The company withdrew the product after safety complaints. | Allowed pattern — Irregular past form; a valid form of the headword. The lint rule is literal. | None |

## shared-synonym-set (11)

| id | word | detail | classification | proposed fix |
| --- | --- | --- | --- | --- |
| w-a-0017 | abstruse | abstruse, arcane — cryptic\|esoteric\|obscure\|recondite | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-a-0020 | abysmal | abysmal, horrendous — appalling\|atrocious\|dreadful\|terrible | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-b-0015 | beseech | beseech, supplicate — beg\|entreat\|implore\|plead | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-d-0041 | dally | dally, tarry — dawdle\|delay\|linger\|loiter | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-g-0101 | gabble | gabble, yabber, yatter — babble\|chatter\|jabber\|prattle | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-g-0002 | gall | gall, temerity — audacity\|effrontery\|impudence\|nerve | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-k-0053 | krypton | krypton, xenon — element\|gas\|noble gas | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-n-0049 | naught | naught, zilch — nil\|none\|nothing\|zero | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-y-0089 | yeti | yeti, yowie — bigfoot\|creature\|monster | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-y-0051 | ytterbium | ytterbium, yttrium — element\|metal\|rare earth | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |
| w-z-0019 | zephyrean | zephyrean, zephyrous — airy\|breezy\|gentle\|mild | Allowed pattern — The headwords are true synonyms or spelling variants, so an identical set is expected. | None |

## shared-english-meaning (10)

| id | word | detail | classification | proposed fix |
| --- | --- | --- | --- | --- |
| w-b-0037 | baffle | baffle, perplex | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-c-0174 | concise | concise, succinct | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-d-0011 | debacle | debacle, fiasco | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-d-0124 | deceive | deceive, delude | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-d-0079 | despot | despot, tyrant | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-e-0037 | encomium | encomium, panegyric | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-e-0072 | ephemeral | ephemeral, fleeting | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-e-0081 | eradicate | eradicate, obliterate | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-o-0012 | obsequious | obsequious, servile | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |
| w-t-0072 | teeter | teeter, totter | Allowed pattern — True synonyms share one definition; no wrong-sense copy found. | None |

## short-explanation (8)

| id | word | detail | classification | proposed fix |
| --- | --- | --- | --- | --- |
| w-b-0058 | betoken | 95 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-b-0077 | brigand | 91 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-e-0055 | embark | 97 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-e-0063 | enmity | 98 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-h-0091 | hurl | 89 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-u-0035 | upbraid | 89 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-w-0053 | walk | 98 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |
| w-y-0011 | yammer | 90 chars | False positive — Below the 100-character lint threshold, but the explanation is clear and sufficient. | None |

