# PublicSector-GRC-Dashboard

Ein datengetriebenes Multi-Regulatorik-Governance-, Risk- & Compliance-(GRC)-Dashboard für Bundes-, Landes- und Kommunalbehörden, KRITIS-Betreiber, öffentliche Unternehmen und regulierte Organisationen. Version 2.0, Stand 12/2026.

---

## Features

### Kernfunktionalität

* **16 Regelwerke** – BSI-Standard 300-1 (IT-Grundschutz++), NIS2/BSIG-neu, EU Cyber Resilience Act & SBOM, PQC/CBOM, Deutschland-Stack, XÖV 3.0/NOOTS, eIDAS 2.0/EUDI-Wallet, EU AI Act, ISMS (ISO 27001:2022), IT-Grundschutz Klassisch, BCMS, CER/KRITIS, ISO 42001, DSGVO, BITV 2.0/WCAG 2.2, DORA
* **63 steuerungsfähige KPIs** – messbare Compliance-Indikatoren mit Zielwert, Richtung, Verantwortlichkeit und Governance-Rhythmus pro Regelwerk
* **Direktionale KPI-Mathematik** – korrekte Auswertung für `higher_is_better` (z. B. MFA-Quote $>95\%$) und `lower_is_better` (z. B. MTTR $\le 1\text{h}$)
* **Behördenprofile** – Filter nach Bund, Land, Kommune, KRITIS und Finanzsektor
* **Gemeinsame Kontrollen (einmal prüfen, mehrfach nachweisen)** – acht übergreifende Kontrollen (`CTRL-IAM-01` bis `CTRL-INTEROP-01`) verknüpfen identische Nachweise über mehrere Regelwerke hinweg
* **Revisionssicherer Audit-Trail** – jede Wertänderung erfordert eine Begründung/Evidenz-ID, wird protokolliert und lokal gespeichert (`localStorage`)
* **Export** – JSON-Backup und CSV-Bericht per Knopfdruck
* **Barrierefreiheit** – BITV 2.0 / WCAG 2.2 AA: semantische Steuerung, ARIA-Attribute, Skip-Link, kontraststarke Farbschemata
* **Hell-/Dunkel-Modus** – Umschaltung über den Button „Hell / Dunkel“
* **Responsive Design** – Desktop, Tablet und Mobile

### Dashboard-Bereiche

1. **Compliance-Übersicht** – Kartenansicht aller Regelwerke mit Score und Status
2. **Kritische Maßnahmen (Alerts)** – dynamische, nach effektiver Lücke priorisierte Maßnahmenliste
3. **KPI-Details & Nachweissteuerung** – Tab-Navigation pro Regelwerk, KPI-Karten mit Fortschrittsbalken und Modal-Tiefenansicht
4. **Gemeinsame Kontrollen** – Mapping der acht übergreifenden Kontrollen auf verknüpfte KPIs
5. **Risiko- & Governance-Matrix** – Compliance-Status, Governance-Struktur und Risikobewertung
6. **Revisions-Audit-Trail** – Änderungsprotokoll mit Zeitstempel, Ziel-KPI und Begründung

---

## Unterstützte Regulatoriken

### EU-Recht

| Regelwerk | KPIs | Geltungsbereich |
|-----------|------|-----------------|
| **EU Cyber Resilience Act & SBOM** (TR-03183-2/-03185) | 5 | Produkte mit digitalen Elementen, 24h-Meldepflicht ab 09/2026 |
| **EU AI Act** (VO (EU) 2024/1689) | 4 | Hochrisiko-KI in der Verwaltung, FRIA nach Art. 27 |
| **eIDAS 2.0 & EUDI-Wallet („d-you“)** | 3 | Akzeptanzpflicht öffentliche Stellen ab 01/2027 |
| **CER-Richtlinie & KRITIS-Dachgesetz** | 3 | Kritische Entitäten (11 Sektoren) |
| **DORA** | 4 | Öffentlicher Finanzsektor |
| **DSGVO, BDSG & Landesdatenschutzgesetze** | 3 | Datenschutz |

### Nationale Standards & Rahmenwerke

| Regelwerk | KPIs | Kurzinfo |
|-----------|------|----------|
| **BSI-Standard 300-1 (IT-Grundschutz++)** | 5 | 20 Praktiken, Anwenderkatalog, Zertifizierung ab 01/2027 |
| **NIS2 & BSIG-neu (NIS2UmsuCG)** | 5 | Risikomanagement § 30, Meldepflicht § 32, Leitungsebene § 38 |
| **IT-Grundschutz Klassisch (BSI 200-1 bis 200-3)** | 4 | Bestandsschutz mit Übergangsfrist bis 2031 |
| **Deutschland-Stack, DVC & ZenDiS** | 5 | IT-Planungsratsbeschluss B-2026/03-IT, openDesk, openCode |
| **XÖV 3.0, NOOTS & Registermodernisierung** | 4 | `XNachweis`, `XDatenschutzcockpit`, KoSIT Validator |
| **BITV 2.0, EN 301 549 & WCAG 2.2** | 3 | Barrierefreiheit |

### Internationale Standards

| Standard | KPIs | Geltungsbereich |
|----------|------|-----------------|
| **ISMS (ISO/IEC 27001:2022)** | 5 | Annex A.5–A.8 |
| **BCMS (ISO 22301 & BSI-Standard 200-4)** | 3 | Business Continuity, Krisenmanagement |
| **ISO/IEC 42001** | 3 | KI-Managementsysteme |
| **PQC & CBOM (BSI TR-02102-1 & C5:2026)** | 4 | Post-Quanten-Migration, hybride Verfahren, Auslauf 2031/2035 |

---

## Schnelleinstieg

### Anforderungen

* Moderner Browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
* Kein Backend, keine externen Abhängigkeiten, kein Build-Prozess

### Startvarianten

1. **Direkt ohne Webserver:** `index.html` per Doppelklick öffnen (`file://`). Die Seite enthält eine eingebettete Kopie des Katalogs und funktioniert sofort. Hinweis: Die `localStorage`-Persistenz verhält sich im `file://`-Modus je Browser unterschiedlich.
2. **Empfohlen (Webserver oder GitHub Pages):** Repository über einen Webserver ausliefern. Das Anwendungsmodul lädt den Katalog dann aus `regulations-catalog.json` per `fetch`.

### Dateistruktur

* `index.html` – Semantisches HTML5-Frontend inkl. eingebettetem Fallback (Katalog-Kopie und Notfall-Skript für den Direktstart)
* `styles.css` – Design-System mit Hell-/Dunkel-Modus und BITV-2.0-Fokus-Indikatoren
* `main.js` – Anwendungsmodul (Berechnungs-Engine, Kontroll-Sync, Audit-Trail, Persistenz, Import/Export)
* `regulations-catalog.json` – Ausgelagerter GRC-Katalog (Behördenprofile, 8 gemeinsame Kontrollen, 16 Regelwerke, 63 KPIs)
* `grc-dashboard-analyse.md` – Code-Review und Architekturbewertung (v1.0)

---

## Bedienungsanleitung

### Navigation

1. **Sidebar** – sechs Bereiche: Compliance-Übersicht → Alerts → KPI-Details & Nachweise → Gemeinsame Kontrollen → Risiko- & Governance-Matrix → Revisions-Audit-Trail. Das Panel „Höchster Handlungsbedarf (Top 3)“ wird zur Laufzeit berechnet.
2. **Compliance-Übersicht** – Klick auf eine Regelwerk-Karte springt direkt zu deren KPI-Details.
3. **Filter & Suche** – Behördenprofil (Bund/Land/Kommune/KRITIS/Finanz), Compliance-Status und Freitextsuche (z. B. „GS++“, „PQC“, „SBOM“, „NOOTS“).

### KPI pflegen

1. KPI-Karte oder „Details & Nachweis“ anklicken → Modal öffnet sich.
2. Neuen Wert und **Begründung/Evidenz-ID** (z. B. Audit-Bericht, Nachweis-ID) eingeben – die Begründung ist Pflicht und landet im Audit-Trail.
3. Optional: **Kontroll-Synchronisation** aktivieren – alle KPIs derselben gemeinsamen Kontrolle werden automatisch mitaktualisiert.
4. Speichern. Werte, Scores, Alerts und Risiko-Matrix aktualisieren sich sofort.

### Status-Berechnung

* 🟢 **Gut**: effektive Lücke $\le 10\%$ (Schwellen pro KPI konfigurierbar)
* 🟠 **Prüfen**: Lücke $\le 25\%$
* 🔴 **Kritisch**: Lücke $> 25\%$

Die Lücke wird richtungsabhängig normiert berechnet, also korrekt für KPIs, bei denen niedrigere Werte besser sind.

### Export, Backup & Zurücksetzen

* **JSON-Export (Backup)** – vollständiger Zustand (Katalog + Audit-Trail)
* **CSV-Export (Bericht)** – tabellarischer KPI-Bericht mit Semikolon-Trennung
* **Standardwerte laden** – setzt alle Werte auf die Katalog-Standardwerte zurück

### Hell / Dunkel

Umschalten über den Button „Hell / Dunkel“ in der Kopfzeile. Die Einstellung wird lokal gespeichert.

---

## KPI-Referenz

### Beispiel: BSI-Standard 300-1 (IT-Grundschutz++) – 5 KPIs

| KPI | Ziel | Gut bis Lücke | Kritisch ab Lücke |
|-----|------|---------------|-------------------|
| OSCAL-Integration (Stand-der-Technik-Bibliothek) | $\ge 90\%$ | $\le 15\%$ | $> 25\%$ |
| Abdeckung der 20 GS++-Praktiken (normal-SdT) | $\ge 95\%$ | $\le 10\%$ | $> 25\%$ |
| Behörden-Blaupausen parametrisiert | $\ge 90\%$ | $\le 15\%$ | $> 25\%$ |
| Praktik Berechtigungsmanagement & MFA | $\ge 95\%$ | $\le 10\%$ | $> 20\%$ |
| Delta-Risikoanalyse für erhöhten Schutzbedarf | $\ge 90\%$ | $\le 15\%$ | $> 25\%$ |

Zwischen den beiden Schwellen gilt der Status „Prüfen“.

**→ Die vollständige KPI-Matrix aller 16 Regelwerke mit 63 KPIs steht in `regulations-catalog.json`** (je KPI: Name, Einheit, Ist-/Zielwert, Richtung, Schwellen, Verantwortlicher, Governance-Rhythmus, optionale Kontroll-Verknüpfung).

---

## Architektur

### Technologie-Stack

* **Frontend**: HTML5, CSS3 (CSS-Variablen, Grid, Flexbox), Vanilla JavaScript (ES6+)
* **Styling**: eigenes Design-System mit semantischen Farbtokens
* **State Management**: In-Memory-JavaScript-Objekte, Persistenz über `localStorage` (Schlüssel `public-sector-grc-state-v2`)
* **Daten**: `regulations-catalog.json` als einzige Datenquelle (schemaVersion 2.0.0), eingebettete Fallback-Kopie in `index.html`

### Betriebsmodi

* **Modus 1 (Standard)**: `main.js` lädt den externen Katalog per `fetch`. Vollständiger Funktionsumfang inklusive Persistenz und Export.
* **Modus 2 (Fallback)**: Wenn `main.js` nicht lädt, übernimmt das in `index.html` eingebettete Notfall-Skript mit der eingebetteten Katalog-Kopie. Die Anzeige funktioniert, Persistenz und Export stehen in diesem Modus nicht zur Verfügung.

---

## 🔄 Versionsverlauf

### v2.0 (Stand 12/2026)

* **Neue Regulatoriken**: BSI-Standard 300-1 („IT-Grundschutz++“), NIS2/BSIG-neu (NIS2UmsuCG, in Kraft seit 06.12.2025), EU CRA & SBOM (24h-Meldepflicht ab 11.09.2026, SBOM-Pflicht ab 12/2027), PQC/CBOM (BSI TR-02102-1, C5:2026, BSI-Auslaufszenario 2031/2035), Deutschland-Stack (Beschluss B-2026/03-IT), XÖV 3.0/NOOTS, eIDAS 2.0 & EUDI-Wallet („d-you“, ab 01/2027)
* **Korrigierte Bestandsstandards**: ISO/IEC 27001:2022, klassischer IT-Grundschutz (BSI 200-1 bis 200-3), BCMS (BSI 200-4/ISO 22301), CER/KRITIS, BITV 2.0/WCAG 2.2, DORA
* **Behobene Kernfehler aus dem v1.0-Review** (siehe `grc-dashboard-analyse.md`): negative Gap-Anzeige bei `lower_is_better`-KPIs, hartcodierte Compliance-Werte, veraltete Normzitate, WCAG-Verstöße
* **Neue Architektur**: ausgelagerter, schema-versionierter Katalog, richtungsabhängige KPI-Mathematik, vollständige Laufzeitdynamisierung, Kontroll-Sync, revisionssicherer Audit-Trail mit Begründungspflicht, `localStorage`-Persistenz, JSON-/CSV-Export, Behördenprofile

### v1.0

* Ursprungsversion: statischer Klickprototyp mit 13 Regelwerken und 60+ KPIs ohne Berechnungs- und Persistenzlogik

---

**Disclaimer**: Dieses Dashboard wird als Governance-, Risk- & Compliance-Monitoring-Tool zu Informations- und Bildungszwecken bereitgestellt. Regulatorische Compliance erfordert professionelle GRC-Beratung und rechtliche Prüfung. Prüfen Sie Anforderungen immer mit den offiziellen Regelsetzungstexten und den Veröffentlichungen der zuständigen Behörden (z. B. BSI, ENISA, EU-Kommission).
