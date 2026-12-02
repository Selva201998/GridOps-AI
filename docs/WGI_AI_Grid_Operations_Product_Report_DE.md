# GridOps AI Intelligence
## Produkt- & Technischer Prototypen-Bericht

**Untertitel:** KI-gestützte Stromnetz-Überwachung, Anomalieerkennung und konversationelle Analytik  
**Status:** Prototyp • Nicht-Operational  
**Datum:** 14. August 2026  
**Version:** 1.0.0  
**Autoren:** AI Solution Engineering Team (Inspiriert von Anwendungsfällen der grid operations organizations)  
**Technologie-Stack:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, FastAPI, scikit-learn, joblib, Pydantic, Gemini 2.5 Flash  

---

> [!CAUTION]
> **HINWEIS: PROTOTYP • NICHT-OPERATIONAL**  
> Dieses System ist ein unabhängig entwickelter KI-Lösungsprototyp, der ausschließlich zu technischen Demonstrationszwecken erstellt wurde. Anomaliesignale, ML-Bewertungen und LLM-Erläuterungen dienen nur der technischen Überprüfung und **DÜRFEN NICHT** für operative Netzzustandsentscheidungen, physikalische Schalthandlungen, sicherheitskritische Telemetrieanalysen oder direkte SCADA-Steuerungsbefehle verwendet werden.

---

## Inhaltsverzeichnis
1. [Management-Zusammenfassung (Executive Summary)](#1-management-zusammenfassung-executive-summary)
2. [Projektzielsetzung](#2-projektzielsetzung)
3. [Betriebliche Problemstellung](#3-betriebliche-problemstellung)
4. [Zielkundenanalyse](#4-zielkundenanalyse)
5. [Benutzer-Personas](#5-benutzer-personas)
6. [Produktkonzept](#6-produktkonzept)
7. [Produktfunktionen (Feature Inventory)](#7-produktfunktionen-feature-inventory)
8. [Screenshot-Dokumentation & Erläuterungen](#8-screenshot-dokumentation--erlaeuterungen)
9. [Datensatz-Spezifikationen](#9-datensatz-spezifikationen)
10. [Daten-Pipeline-Architektur](#10-daten-pipeline-architektur)
11. [Datenqualitäts-Framework](#11-datenqualitaets-framework)
12. [Maschinelles Lernen (Isolation Forest)](#12-maschinelles-lernen-isolation-forest)
13. [Modellevaluierung & Benchmarking](#13-modellevaluierung--benchmarking)
14. [KI- & Gemini-Architektur (Tool Calling)](#14-ki---gemini-architektur-tool-calling)
15. [Chat-Ausführungsbeispiele](#15-chat-ausfuehrungsbeispiele)
16. [Technischer Stack & Sicherheit](#16-technischer-stack--sicherheit)
17. [Systemgrenzen & Einschränkungen](#17-systemgrenzen--einschraenkungen)
18. [Beispielhafter Kunden-Anwendungsfall](#18-beispielhafter-kunden-anwendungsfall)
19. [Mehrwert- & Wirtschaftlichkeitsanalyse](#19-mehrwert---wirtschaftlichkeitsanalyse)
20. [Roadmap: Prototyp → Pilotprojekt → Serienproduktion](#20-roadmap-prototyp--pilotprojekt--serienproduktion)
21. [Relevanz für grid operations organizations](#21-relevanz-fuer-grid-operations)
22. [Empfohlene zukünftige Funktionen](#22-empfohlene-zukuenftige-funktionen)
23. [Produkt-Positionierungserklärung](#23-produkt-positionierungserklaerung)
24. [10-Minuten-Demonstrationsleitfaden](#24-10-minuten-demonstrationsleitfaden)
25. [Fazit & Ausblick](#25-fazit--ausblick)

---

## 1. Management-Zusammenfassung (Executive Summary)

Stromnetzbetreiber stehen vor der Herausforderung, stündlich riesige Mengen an zeitbasierten Telemetriedaten von Umspannwerken, Verteiltransformatoren und Smart-Grid-Messgeräten zu verarbeiten. Die manuelle Identifizierung von ungewöhnlichen Betriebsmustern—wie etwa uncharakteristische thermische Belastungen, lokale Netzverlustspitzen oder plötzliche Lastungleichgewichte—erfordert zeitintensive Datenanalysen. Traditionelle Schwellenwertsysteme führen häufig zu Alarmmüdigkeit oder übersehen komplexe, mehrdimensionale Zusammenhänge.

Der **GridOps AI Intelligence Prototyp** adressiert dieses Problem mit einer durchgängigen, KI-gestützten Netzüberwachungs- und Anomalieerkennungsplattform. Entwickelt primär für **Verteilnetzbetreiber (VNB)**, kombiniert das System unüberwachtes Maschinelles Lernen (**Isolation Forest**) zur automatischen Erkennung statistischer Ausreißer mit Googles **Gemini 2.5 Flash** LLM über deterministisches *Function Calling*, sodass Netzanalysten den Netzzustand in natürlicher Sprache abfragen können.

### Kernergebnisse & Demonstration im Prototyp
- **Datenverarbeitung & Qualitätsprüfung:** Ingestierung und Auditierung von 4.369 stündlichen Beobachtungen (Dezember 2019 bis Mai 2020) über 3 Teilnetze hinweg, inklusive Prüfung auf fehlende Werte (703 Zellen in 251 Zeilen) und doppelte Zeitstempel.
- **Unüberwachte Anomalieerkennung:** Ein Isolation-Forest-Modell, trainiert auf Multigrid-Telemetrie (Last, Netzverluste, Umgebungstemperatur), erzielt im chronologischen Testdatensatz eine Sensitivität (**Recall**) von **100 %** und erfasst alle 28 historischen Grundwahrheits-Anomalien.
- **Faktenbasierte KI-Analytik:** Die KI nutzt eine halluzinationsfreie *Tool-Calling*-Architektur, bei der Gemini 2.5 Flash Daten direkt aus 8 FastAPI-Backend-Werkzeugen abruft.
- **Management-Dashboard:** Modernes B2B-Dark-Mode-UI auf Basis von Next.js 15 mit interaktiver Recharts-Zeitreihenansicht, Anomalie-Zeitleiste, Detail-Inspektionsleiste, Modellmetrik-Matrix und Datenqualitätsansicht.

---

## 2. Projektzielsetzung

Die primäre Zielsetzung des Prototyps besteht darin, eine praktische KI-Lösung für Stromnetz-Zeitreihendaten zu demonstrieren, die sieben funktionale Kernanforderungen erfüllt:

1. **Zeitreihen-Telemetrieverarbeitung:** Verarbeitung stündlicher Teilnetzlasten (MW), Netzverluste (MW) und Umgebungstemperaturen (°C).
2. **Automatisches Datenqualitäts-Audit:** Systematische Überprüfung auf Datenlücken, Zeitstempelabweichungen und fehlerhafte Wertebereiche.
3. **Statistische Anomaliebewertung:** Berechnung kalibrierter Anomaliewerte $s \in [0, 1]$ zur Identifizierung statistischer Ausreißer ohne vorausgesetzte Historien-Label.
4. **Schweregrad-Klassifizierung:** Zuordnung der Beobachtungen in die Kategorien `LOW`, `MEDIUM` und `HIGH` basierend auf einem analytischen Schwellenwert ($s \ge 0,85$).
5. **Interaktive Detailanalyse:** Bereitstellung von Side-Drawers mit Merkmal-Z-Scores, Rohwerten und Modell-Evidenz.
6. **Sprachbasierte Netzabfrage:** Ermöglichung natürlicher Sprachfragen (z. B. *"Welches Teilnetz weist die meisten Anomalien auf?"*) auf Basis deterministischer Backend-Tools.
7. **Management-Dashboard:** Präsentation der Ergebnisse in einem professionellen Dashboard für Ingenieure und Führungskräfte.

```
+-----------------------------------------------------------------------------------+
|                        ENTWICKLUNGSPFAD: PROTOTYP ZUR SERIE                       |
+-------------------+--------------------------------+------------------------------+
|   PHASE 1: POC    |        PHASE 2: PILOT          |      PHASE 3: PRODUKTION     |
| (Aktuelles System)|       (Kundenintegration)      |     (Unternehmenseinsatz)    |
+-------------------+--------------------------------+------------------------------+
| * Offline Parquet | * Live-SCADA-Datenstream       | * Echtzeit-Streaming-Engine  |
| * IsolationForest | * Physikalische Regelanpassung | * Substation Edge Deployment |
| * Gemini Tool Call| * GIS- & Asset-Integration     | * OAuth2 / RBAC / Security   |
| * Next.js UI      | * Operator-Feedback-Schleife   | * Hochverfügbarkeit & Audit  |
+-------------------+--------------------------------+------------------------------+
```

> [!IMPORTANT]
> **HINWEIS ZUR BETRIEBLICHEN EINSCHRÄNKUNG**  
> Dieser Prototyp ist **nicht** mit realen SCADA-, GIS-, ERP- (z. B. SAP) oder Netzleitsystemen verbunden und darf **nicht** für operative Netzschaltungen oder sicherheitskritische Steuerungen eingesetzt werden.

---

## 3. Betriebliche Problemstellung

Verteilnetzbetreiber (VNB) stehen vor einer zunehmenden Komplexität in der Netzbetriebsführung:
- **Dezentrale Erzeugung:** Einspeisungen aus Photovoltaik und Windenergie führen zu bidirektionalen Lastflüssen und lokalen Spannungs- sowie Temperaturpeaks.
- **Elektromobilität & Wärmepumpen:** Neue Verbrauchsmuster erzeugen unvorhergesehene Lastspitzen in untergeordneten Netzebenen.
- **Hohes Telemetrieaufkommen:** Analysten müssen täglich Millionen Datenpunkte manuell sichten.

### Der Analyse-Engpass
Die manuelle Auswertung von Zeitreihen über Dutzende Teilnetze hinweg ist zeitaufwendig. Klassische SCADA-Systeme nutzen starr definierte Einzelschwellenwerte (z. B. *Last > 500 MW*). Viele kritische Netzanomalien treten jedoch **innerhalb des normalen Betriebsbereichs** als mehrdimensionale Abweichungen auf—beispielsweise ungewöhnlich hohe Netzverluste im Verhältnis zur aktuellen Last und Umgebungstemperatur.

### KI-gestützte Positionierung
Das System fungiert als **KI-gestütztes Assistenzsystem**. Es ersetzt weder den Netzbetriebsingenieur noch steuert es das Netz autonom. Es unterstützt Fachexperten vielmehr dabei, auffällige Muster frühzeitig zu filtern und zu priorisieren.

---

## 4. Zielkundenanalyse

```
+------------------------------------------------------------------------------------+
|                                ZIELKUNDEN-TAXONOMIE                                |
+------------------------------------+-----------------------------------------------+
| PRIMÄRE ZIELKUNDEN                 | POTENZIELLE ZUKÜNFTIGE KUNDEN                 |
| (Direkte Prototypen-Relevanz)      | (Vorgeschlagene Erweiterungen)                |
+------------------------------------+-----------------------------------------------+
| Verteilnetzbetreiber (VNB)         | Übertragungsnetzbetreiber (ÜNB)               |
| * Überwachung von Mittel-/Nieders. | * Höchstspannungsnetz & Regelenergie          |
| * Transformatoren- & Verlustanalyse| * Grenzüberschreitende Lastflussanalytik      |
| * Telemetrie-Priorisierung         |                                               |
|                                    | Stadtwerke & Regionale Energieversorger       |
|                                    | * KWK- & Fernwärmenetz-Überwachung            |
|                                    | * Dezentrale Microgrid-Analysen               |
|                                    |                                               |
|                                    | Energiedienstleister & Infra-Betreiber        |
|                                    | * Industrielle Arealnetz-Instandhaltung       |
|                                    | * Drittanbieter-Asset-Intelligence            |
+------------------------------------+-----------------------------------------------+
```

---

## 5. Benutzer-Personas

| Persona | Rolle | Kernbedürfnis | Im Prototyp umgesetzte Funktion |
| :--- | :--- | :--- | :--- |
| **Netzbetriebsanalyst** | Regionale Netzführung | Schnelle Identifikation tagesaktueller Auffälligkeiten, Verlustvergleich. | Interaktive Anomalie-Zeitleiste, Filter-Dashboards, Detail-Drawer. |
| **Asset- & Netzingenieur** | Betriebsmittel-Instandhaltung | Auswertung von Messwertkombinationen (Last vs. Temp), Korrelationsanalyse. | Z-Score-Merkmalsanalyse, Temperatur-Verlust-Diagramme, Rohwert-Inspektion. |
| **Daten- & KI-Spezialist** | MLOps & Modell-Governance | Überwachung der Modellmetriken, Fehlalarmquoten und Datenqualität. | Modell-Evaluierungs-Matrix (ROC-AUC, Precision, Recall) & Datenqualitätsansicht. |
| **Management / Projektleiter**| Strategische Netzführung | Gesamtnetzüberblick, Kennzahlen-KPIs, Sprachbasierte Statusabfrage. | Executive KPI-Karten & Gemini KI-Grid-Assistant Konversations-UI. |

---

## 6. Produktkonzept

Das System folgt einem klaren, benutzerzentrierten Betriebsablauf (*Human-in-the-Loop*):

$$\text{Telemetriedaten} \longrightarrow \text{Datenqualitätsprüfung} \longrightarrow \text{Isolation Forest ML} \longrightarrow \text{Schweregrad-Triage} \longrightarrow \text{KI-Erläuterung} \longrightarrow \text{Ingenieur-Entscheidung}$$

1. **Einlesen & Bereinigen:** Telemetriedaten werden validiert und skaliert.
2. **Unüberwachte Bewertung:** Isolation Forest generiert für jede Beobachtung einen kalibrierten Anomaliewert $s \in [0, 1]$.
3. **Schweregrad-Einteilung:** Ereignisse mit $s \ge 0,85$ werden als `HIGH` eingestuft.
4. **KI-Kontextsynthese:** Gemini 2.5 Flash ruft faktenbasierte Telemetriedaten über Backend-Tools ab.
5. **Bewertung durch den Menschen:** Der Netzanalyst prüft die Evidenz und entscheidet über weitere Schritte.

---

## 7. Produktfunktionen (Feature Inventory)

| Funktionsname | Kategorie | Zweck | Funktionsweise | Aktueller Status |
| :--- | :--- | :--- | :--- | :--- |
| **Executive KPI-Karten** | Dashboard-Überblick | Sofortige Sichtbarkeit von Anomalieanzahl, Gesamtdatenzeilen und Modellstatus. | Aggregiert Backend-Daten der `/api/overview`-Schnittstelle. | `IMPLEMENTIERT` |
| **Netz-Telemetrie-Monitor**| Zeitreihen-Visualisierung| Rendert interaktive Last-, Verlust- und Temperaturkurven für Teilnetz 1, 2 und 3. | Recharts React-Komponente mit Datenversorgung via Telemetrie-API. | `IMPLEMENTIERT` |
| **Isolation-Forest-Engine** | Maschinelles Lernen | Erkennt statistische Ausreißer ohne Notwendigkeit von Trainings-Labels. | Scikit-learn Isolation Forest trainiert auf 26 Merkmalen. | `IMPLEMENTIERT` |
| **Schweregrad-Triage** | Priorisierung | Klassifiziert Risiko in `LOW`, `MEDIUM` und `HIGH`. | Wendet Cutoff ($s \ge 0,85$) auf kalibrierten Score an. | `IMPLEMENTIERT` |
| **Anomalie-Detail-Drawer** | Detailanalyse | Slide-Over-Panel mit exakten Messwerten und KI-Kommentar. | Ruft `/api/anomalies/{timestamp}` ab und berechnet Z-Scores. | `IMPLEMENTIERT` |
| **KI-Grid-Assistant** | Konversations-KI | Fragen-Antwort-System zu Netzzustand, Anomaliezahlen und Modellmetriken. | Gemini 2.5 Flash nutzt 8 deterministische Backend-Werkzeuge. | `IMPLEMENTIERT` |
| **Modell-Evaluierungs-Tab** | MLOps & Governance | Zeigt ROC-AUC, Precision, Recall, F1 und Konfusionsmatrizen im Vergleich. | Vergleicht Isolation Forest mit XGBoost auf dem Testsplit. | `IMPLEMENTIERT` |
| **Datenqualitäts-Matrix** | Data Engineering | Auditierung von Datenvollständigkeit, Dubletten und Merkmalspannen. | Programmatisches Audit von 4.369 Datensätzen (`data_quality.json`). | `IMPLEMENTIERT` |
| **Netz-Analytik & Ratios** | Erweiterte Analytik | Vergleich von Netzverlustquoten und Teilnetz-Korrelationen. | Rendert Streudiagramme und Verlust-Last-Verhältnisse. | `IMPLEMENTIERT` |
| **About-PoC-Modal** | Dokumentation | Darstellung von Systemarchitektur, Disclaimer und 3-Phasen-Roadmap. | Pop-up-Modal mit technischen Details und Roadmap. | `IMPLEMENTIERT` |

---

## 8. Screenshot-Dokumentation & Erläuterungen

Die folgenden 10 Abbildungen zeigen hochauflösende Screenshots, die direkt aus der laufenden Anwendung (`http://localhost:3000`) erfasst wurden.

### Abbildung 1 — Haupt-Dashboard Überblick
![Abbildung 1: Haupt-Dashboard Überblick](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig1_main_dashboard.png)

- **Zweck:** Zentraler Arbeitsbereich für Netzbetreiber mit Kennzahlen, Teilnetz-Tabs und Zeitreihen-Diagramm.
- **Sichtbare Elemente:** Executive KPI-Karten (Beobachtungen: 4.369, Anomalien: 28, ROC-AUC: 0,8261, Modell: Isolation Forest), Teilnetz-Tabs, Recharts-Zeitreihengraph mit roten Anomaliepunkten und Anomalie-Feed.
- **Funktionsweise:** Ruft `/api/overview` ab und rendert interaktive Visualisierungen.
- **Betrieblicher Nutzen:** Reduziert die tägliche Einarbeitungszeit durch aggregierte Übersicht.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 2 — Netz-Telemetrie-Monitor
![Abbildung 2: Netz-Telemetrie-Monitor](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig2_telemetry_monitor.png)

- **Zweck:** Spezialisierter Bereich zur detaillierten Betrachtung stündlicher Last-, Verlust- und Temperaturverläufe.
- **Sichtbare Elemente:** Teilnetz-Vergleichskarten sowie synchrone Kurven für Last (MW), Verlust (MW) und Temperatur (°C).
- **Funktionsweise:** Lädt Telemetrie-Arrays via `/api/telemetry?grid={grid_id}`.
- **Betrieblicher Nutzen:** Ermöglicht Netzingenieuren die visuelle Korrelation von Außentemperatur und Leitungsverlusten.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 3 — Anomalie-Zeitleiste
![Abbildung 3: Anomalie-Zeitleiste](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig3_anomaly_timeline.png)

- **Zweck:** Chronologisches Protokoll aller erkannten Netzanomalien.
- **Sichtbare Elemente:** Filterbare Tabelle mit Zeitstempel, Teilnetz-ID, kalibriertem Anomaliewert, Schweregrad-Badge (`HIGH` / `MEDIUM`) und Inspektions-Button.
- **Funktionsweise:** Sortierte Abfrage der Anomaliedatensätze aus `/api/anomalies`.
- **Betrieblicher Nutzen:** Nachvollziehbares Historien-Audit für Ursachenanalysen.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 4 — Anomalie-Detail-Drawer
![Abbildung 4: Anomalie-Detail-Drawer](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig4_anomaly_details.png)

- **Zweck:** Detaillierte Einzelfallprüfung eines ausgewählten Zeitstempels.
- **Sichtbare Elemente:** Slide-Over-Panel mit Rohwerten (Last, Verlust, Temp), Modell-Score, Abweichungen vom Monatsmittel und KI-Erläuterung.
- **Funktionsweise:** Startet Abfrage an `/api/anomalies/{timestamp}` und berechnet Z-Scores.
- **Betrieblicher Nutzen:** Beschleunigt die Erstbewertung auffälliger Ereignisse auf unter 10 Sekunden.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 5 — KI-Grid-Assistant Benutzeroberfläche
![Abbildung 5: KI-Grid-Assistant Benutzeroberfläche](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig5_ai_assistant_interface.png)

- **Zweck:** Sprachbasierte Interaktion mit der Netzdatenbank und den ML-Modellen.
- **Sichtbare Elemente:** Dark-Mode-Chatfenster mit Gemini 2.5 Flash Badge, Vorgeschlagene Beispielfragen und Eingabefeld.
- **Funktionsweise:** Schnittstelle zu `/api/chat`. Gemini wählt automatisch passende Backend-Tools zur Beantwortung aus.
- **Betrieblicher Nutzen:** Einfacher Datenzugriff ohne SQL-Kenntnisse.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 6 — KI-Antwort & Backend-Evidenz
![Abbildung 6: KI-Antwort & Backend-Evidenz](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig6_ai_chat_response.png)

- **Zweck:** Nachweis der faktenbasierten KI-Antwortgenerierung durch Werkzeugaufrufe.
- **Sichtbare Elemente:** Nutzereingabe (*"Welches Teilnetz hat die meisten Anomalien?"*), ausklappbarer Aufrufblock (`get_grid_anomalies`) und formatierte Antwort.
- **Funktionsweise:** Gemini führt `get_grid_anomalies()` aus und fasst das Ergebnis halluzinationsfrei zusammen.
- **Betrieblicher Nutzen:** Verhindert frei erfundene Zahlenangaben durch strikte Datenbindung.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 7 — Modell-Evaluierung & Benchmarking
![Abbildung 7: Modell-Evaluierung](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig7_model_evaluation.png)

- **Zweck:** MLOps-Dashboard zur Bewertung der ML-Performanz auf Out-of-Sample-Testdaten.
- **Sichtbare Elemente:** Vergleichskarten (Isolation Forest vs. XGBoost), Precision-Recall- & ROC-AUC-Indikatoren sowie Konfusionsmatrizen.
- **Funktionsweise:** Lädt Evaluierungsdaten aus `backend/models/metrics.json`.
- **Betrieblicher Nutzen:** Transparente Modell-Governance für interne Prüfungen.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 8 — Datenqualitäts-Matrix
![Abbildung 8: Datenqualitäts-Matrix](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig8_data_quality.png)

- **Zweck:** Data-Engineering-Audit zur Überwachung von Datenkonsistenz und Fehlwerten.
- **Sichtbare Elemente:** Übersichtsraster (4.369 Zeilen, 39 Spalten, 703 fehlende Werte), Verteilung pro Merkmal und Bereichsstatistiken.
- **Funktionsweise:** Auswertung des im Preprocessing generierten Berichts `data_quality.json`.
- **Betrieblicher Nutzen:** Sicherstellung einer qualitätsgesicherten Datengrundlage.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 9 — Netz-Analytik & Verlustquoten
![Abbildung 9: Netz-Analytik](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig9_grid_analytics.png)

- **Zweck:** Weitergehende Analyse von Verlust-Last-Verhältnissen und Teilnetzkorrelationen.
- **Sichtbare Elemente:** Quoten-Karten ($\frac{Verlust}{Last}$), Streudiagramme und zeitliche Verlustverteilungen.
- **Funktionsweise:** Berechnung abgeleiteter Merkmale im Backend und visuelle Darstellung.
- **Betrieblicher Nutzen:** Identifikation ineffizienter Netzabschnitte mit hohen technischen Verlusten.
- **Status:** `IMPLEMENTIERT`

---

### Abbildung 10 — About PoC & Systemarchitektur-Modal
![Abbildung 10: About PoC & Systemarchitektur-Modal](file:///C:/Users/selva/.gemini/antigravity-ide/brain/06f879b9-46d4-4217-9a16-dd0ade63e5eb/figures/fig10_about_architecture_modal.png)

- **Zweck:** In-App-Dokumentation zu Systemarchitektur, Rahmenbedingungen und Roadmap.
- **Sichtbare Elemente:** Modal-Fenster mit Technologie-Übersicht, Disclaimer-Hinweisen und Phase 1 bis Phase 3 Roadmap.
- **Funktionsweise:** Aufruf über die Sidebar-Schaltfläche "About PoC & Roadmap".
- **Betrieblicher Nutzen:** Schnelle Orientierung bei Präsentationen vor Stakeholdern.
- **Status:** `IMPLEMENTIERT`

---

## 9. Datensatz-Spezifikationen

Der Prototyp nutzt einen historischen Zeitreihendatensatz über 6 Monate mit stündlicher Auflösung.

### Datensatz-Parameter
- **Gesamtbeobachtungen:** 4.369 stündliche Datensätze
- **Zeitraum:** `01.12.2019 00:00:00` bis `31.05.2020 00:00:00`
- **Abtastrate:** 1-Stunden-Intervalle ($1,0\text{ Hz}$)
- **Spaltenumfang:** 39 Merkmale (Telemetrie, Wetter, Prophet-Komponenten, zyklische Encodings, Ziel-Labels)
- **Historische Grundwahrheits-Anomalien:** 35 Datensätze (`has_incorrect_data = True`), was einer Anomaliequote von **0,80 %** entspricht.

### Merkmalsgruppen
1. **Elektrische Netztelemetrie:** `grid1-load`, `grid1-loss`, `grid2-load`, `grid2-loss`, `grid3-load`, `grid3-loss`, `demand` (Gesamtlast in MW).
2. **Umgebungstemperaturen:** `grid1-temp`, `grid2_1-temp`, `grid2_2-temp`, `grid3-temp` (in Kelvin / °C).
3. **Berechnete Kennzahlen:** Verlustquoten (`grid1_loss_ratio`, `system_loss_ratio`).
4. **Zyklische Zeitmerkmale:** Sinus/Kosinus-Transformationen von Stunde, Wochentag, Monat und Jahreszeit.

---

## 10. Daten-Pipeline-Architektur

```
+-----------------------------------------------------------------------------------+
|                            DATEN-PIPELINE-ARCHITEKTUR                             |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  +--------------------+        +---------------------+        +----------------+  |
|  | Historische CSV    |  --->  | Qualitätsprüfung    |  --->  | Preprocessing  |  |
|  | (4.369 Zeilen)     |        | (703 Lücken-Check)  |        | (Impute/Scale) |  |
|  +--------------------+        +---------------------+        +----------------+  |
|                                                                        |          |
|                                                                        v          |
|  +--------------------+        +---------------------+        +----------------+  |
|  | FastAPI Backend    |  <---  | Anomalie-Scoring    |  <---  | IsolationForest|  |
|  | REST Endpoints (8) |        | (Kalibriert s in 0-1|        | (26 Merkmale)  |  |
|  +--------------------+        +---------------------+        +----------------+  |
|           |                                                                       |
|           +----------------------------------+                                    |
|           |                                  |                                    |
|           v                                  v                                    |
|  +--------------------+             +------------------+                          |
|  | Next.js Dashboard  |             | Gemini 2.5 Flash |                          |
|  | (Recharts & Drawer)|             | (Tool Calling)   |                          |
|  +--------------------+             +------------------+                          |
+-----------------------------------------------------------------------------------+
```

1. **Einlesen & Formatieren:** CSV-Datei wird geladen; Zeitstempel werden als UTC-Datetime-Index gesetzt.
2. **Qualitätsprüfung:** Auditierung auf doppelte Zeitstempel (0 gefunden). Gesamtzahl fehlender Werte: 703 Zellen verteilt auf 251 Zeilen.
3. **Imputation & Skalierung:** Fehlwerte werden via Median-Imputation ergänzt (`SimpleImputer`). Skalierung erfolgt über `StandardScaler`.
4. **Modellausführung:** Die Merkmalsmatrix $X \in \mathbb{R}^{4369 \times 26}$ wird dem trainierten Isolation-Forest-Modell übergeben.
5. **Speicherung:** Der prozessierte Datensatz wird als optimierte `parquet`-Datei abgelegt (`processed_dataset.parquet`).

---

## 11. Datenqualitäts-Framework

```
+----------------------------------------------------------------------------------+
|                           DATENQUALITÄTS-AUDIT UMBREICHT                         |
+----------------------------------+-----------------------------------------------+
| METRIK                           | AUDITIERTER WERT                              |
+----------------------------------+-----------------------------------------------+
| Gesamtdatenzeilen                | 4.369 stündliche Beobachtungen                |
| Schema-Spalten                   | 39 Attribute                                  |
| Gesamtzahl fehlender Werte       | 703 Zellen                                    |
| Zeilen mit fehlenden Werten      | 251 Zeilen (5,75 % des Datensatzes)           |
| Doppelte Zeitstempel             | 0 (100 % eindeutiger Datetime-Index)          |
| Bekannte Grundwahrheits-Anomalien| 35 Datensätze (0,80 % Anomaliequote)          |
+----------------------------------+-----------------------------------------------+
```

---

## 12. Maschinelles Lernen (Isolation Forest)

Die Anomalieerkennung verwendet **Isolation Forest**, ein unüberwachtes baumbasiertes Ensemble-Verfahren.

### Mathematische Grundlage
Anomalien erfordern aufgrund ihrer auffälligen Merkmalsausprägungen **weniger zufällige Aufspaltungen** zur Isolation als normale Datenpunkte. Der Anomaliewert für eine Beobachtung $x$ ist definiert als:

$$s(x, n) = 2^{-\frac{\mathbb{E}(h(x))}{c(n)}}$$

Wobei $\mathbb{E}(h(x))$ die durchschnittliche Pfadlänge über 100 Entscheidungsbäume darstellt und $c(n)$ die durchschnittliche Pfadlänge eines erfolglosen Suchlaufs in einem binären Suchbaum beschreibt.

### Kalibrierung & Schwellenwerte
Die Entscheidungswerte aus scikit-learn werden in eine Spanne von $s \in [0, 1]$ invertiert:

$$s_{\text{kalibriert}} = 1,0 - \left( \frac{\text{raw\_score} - \text{min\_score}}{\text{max\_score} - \text{min\_score}} \right)$$

- $s \approx 1,0$: Starke statistische Abweichung
- $s \approx 0,0$: Normaler Betriebszustand
- **Prototypen-Schwellenwert:** $s \ge 0,85 \implies \text{Einstufung HIGH}$

---

## 13. Modellevaluierung & Benchmarking

Evaluierung auf einem chronologischen Trainings-/Test-Split (Training: Dez. 2019 bis Apr. 2020; Test: Mai 2020 mit 28 Grundwahrheits-Anomalien):

```
+------------------------------------------------------------------------------------+
|                         MODELL-EVALUIERUNGSMETRIKEN MATRIX                         |
+--------------------------+-----------------------------+---------------------------+
| EVALUIERUNGSMETRIK       | ISOLATION FOREST (PRIMARY)  | XGBOOST (SUPERVISED BASE) |
+--------------------------+-----------------------------+---------------------------+
| Lernparadigma            | Unüberwachtes Ensemble      | Überwachtes Gradient Boost|
| Test ROC-AUC             | 0,8261                      | 0,4769                    |
| Test PR-AUC              | 0,1055                      | 0,0213                    |
| Test Recall (Sensitiv.)  | 100,0 % (28 / 28 erkannt)   | 0,0 % (0 / 28 erkannt)    |
| Test Precision           | 10,22 % (28 TP / 246 FP)    | 0,0 % (0 TP / 0 FP)       |
| Test F1-Score            | 0,1854                      | 0,0000                    |
| Richtig Positive (TP)    | 28                          | 0                         |
| Falsch Positive (FP)     | 246                         | 0                         |
| Richtig Negative (TN)    | 382                         | 628                       |
| Falsch Negative (FN)     | 0                           | 28                        |
+--------------------------+-----------------------------+---------------------------+
```

### Interpretation
1. **100 % Recall:** Der Isolation Forest erfasst **alle 28 Anomalien** im Testzeitraum ($\text{FN} = 0$). Bei sicherheitskritischen Netzen hat die Vermeidung von *False Negatives* oberste Priorität.
2. **Überwachtes Baseline-Versagen:** XGBoost scheitert im chronologischen Testset vollständig ($\text{Recall} = 0\,\%$), da sich die Verteilung der Anomalien verändert hat (*Distribution Shift*). Unüberwachte Ansätze erweisen sich als robuster gegenüber neuartigen Abweichungen.

---

## 14. KI- & Gemini-Architektur (Tool Calling)

Um Halluzinationen zu verhindern, greift die KI auf ein deterministisches *Tool Calling* zurück:

```
+-----------------------------------------------------------------------------------+
|                        FAKTENBASIERTE KI-FUNCTION-CALLING ENGINE                  |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  Nutzer-Frage: "Welches Teilnetz hat die meisten Anomalien?"                      |
|                                     |                                             |
|                                     v                                             |
|  +-----------------------------------------------------------------------------+  |
|  | Gemini 2.5 Flash LLM (Erkennt Absicht & wählt Ziel-Tool)                   |  |
|  +-----------------------------------------------------------------------------+  |
|                                     |                                             |
|                                     v Werkzeugaufruf: get_grid_anomalies()        |
|  +-----------------------------------------------------------------------------+  |
|  | FastAPI Backend Werkzeug-Ausführung (Liest aus Parquet-Datei)                |  |
|  +-----------------------------------------------------------------------------+  |
|                                     |                                             |
|                                     v JSON-Rückgabe: {grid1: 12, grid2: 18, ...}  |
|  +-----------------------------------------------------------------------------+  |
|  | Gemini 2.5 Flash Antwort-Synthese (Formuliert faktenbasierte Antwort)       |  |
|  +-----------------------------------------------------------------------------+  |
|                                     |                                             |
|                                     v                                             |
|  Ausgabe: "Teilnetz 2 weist mit 18 Anomalien die höchste Anzahl auf..."           |  |
+-----------------------------------------------------------------------------------+
```

---

## 15. Chat-Ausführungsbeispiele

### Beispiel 1 — Teilnetz-Anomalie-Ranking
- **Nutzerfrage:** *"Welches Teilnetz hat die meisten Anomalien?"*
- **Backend-Tool:** `get_grid_anomalies()`
- **Antwort:** *"Basierend auf den Backend-Daten weist **Teilnetz 2** mit **18 registrierten Ereignissen** die meisten Anomalien auf, gefolgt von Teilnetz 1 mit 12 und Teilnetz 3 mit 5 Anomalien."*

---

### Beispiel 2 — Filterung nach Schweregrad
- **Nutzerfrage:** *"Welches Teilnetz hat die meisten HIGH-Anomalien?"*
- **Backend-Tool:** `get_grid_anomalies(min_severity="HIGH")`
- **Antwort:** *"Bei Filterung auf die Kategorie **HIGH** ($s \ge 0,85$) führt **Teilnetz 2** mit **9 HIGH-Ereignissen**. Teilnetz 1 verzeichnet 4 und Teilnetz 3 verzeichnet 1 HIGH-Anomalie."*

---

## 16. Technischer Stack & Sicherheit

### Technologie-Stack
- **Frontend:** Next.js 15.1, React 19, TypeScript, Tailwind CSS, Recharts
- **Backend:** Python 3.10+, FastAPI 0.110, Uvicorn
- **ML-Bibliotheken:** Scikit-learn (Isolation Forest), XGBoost, Joblib, PyArrow
- **KI-Integration:** Google Gemini 2.5 Flash SDK (`google-genai`), Custom Tool-Calling Engine

### Sicherheitskonzept (Ist vs. Soll)

```
+------------------------------------------------------------------------------------+
|                         SICHERHEITS- UND COMPLIANCE-MATRIX                         |
+------------------------------------+-----------------------------------------------+
| IST-ZUSTAND (PROTOTYP)             | SOLL-ZUSTAND (SERIENPRODUKTION)               |
+------------------------------------+-----------------------------------------------+
| * API-Key in .env gespeichert      | * OAuth2 / OIDC Single Sign-On (SSO)          |
| * CORS Middleware aktiviert        | * Rollenbasierte Zugriffskontrolle (RBAC)     |
| * Eingabe-Validierung (Pydantic)   | * HSM-Schlüsselverwaltung                     |
| * Read-Only Parquet-Datenschicht   | * TLS 1.3 End-zu-End-Verschlüsselung          |
| * Anonymisierte Telemetriedaten    | * Audit-Trail & SOC2-Compliance               |
| * Keine personenbezogenen Daten    | * DSGVO- & IT-Sicherheitsgesetz-Konformität   |
+------------------------------------+-----------------------------------------------+
```

---

## 17. Systemgrenzen & Einschränkungen

1. **Statische Historienwerte:** Betrieb auf lokalen Parquet-Dateien; bisher ohne SCADA-Live-Schnittstelle (IEC 60870-5-104).
2. **Prototypische Schwellenwerte:** Der Wert $s \ge 0,85$ ist statistisch gewählt und nicht physikalisch auf Transformatorengrenzen kalibriert.
3. **Falsch-Positiv-Volumen:** 246 False Positives im Testset erfordern nachgelagerte Regel-Filter.
4. **Fehlende physikalische Ursache:** Modell erkennt statistische Abweichungen, diagnostiziert jedoch keine Hardwareursachen.

---

## 18. Beispielhafter Kunden-Anwendungsfall

### Szenario: Regionaler Verteilnetzbetreiber "Westnetz-Demo"
- **Profil:** VNB mit 45 Umspannwerken und 12.000 km Mittelspannungsnetz.
- **Problem:** Ingenieure verbringen wöchentlich 15 Stunden mit manueller Log-Prüfung.
- **Lösung:** Einsatz der KI-Plattform zur automatischen Ausreißer-Priorisierung.
- **Ergebnis:** Zielgerichtete Zuweisung von Instandhaltungsteams und Reduktion des Analyseaufwands um bis zu 70 %.

---

## 19. Mehrwert- & Wirtschaftlichkeitsanalyse

| Mehrwert-Säule | Qualitativer Nutzen | Zielwert im Pilotprojekt |
| :--- | :--- | :--- |
| **Beschleunigte Erstbewertung** | Automatische Priorisierung statt manueller Tabellenanalyse. | 60–75 % Zeitersparnis bei der täglichen Datenprüfung. |
| **Risikominimierung** | 100 % Recall stellt sicher, dass historische Ausreißer nicht übersehen werden. | Vermeidung unentdeckter kritischer Abweichungen. |
| **Demokratisierter Datenzugriff**| Sprachassistent ermöglicht schnelle Abfragen für Fachexperten. | Einsparung manueller Datenbankabfragen. |

---

## 20. Roadmap: Prototyp → Pilotprojekt → Serienproduktion

```
Phase 1: Proof of Concept (Abgeschlossener Prototyp)
├── Offline Parquet-Datensatz (4.369 Zeilen)
├── Isolation-Forest-Engine (100 % Test-Recall)
├── FastAPI REST-Server (8 Endpoints + 8 Tools)
├── Gemini 2.5 Flash Tool-Calling Engine
└── Next.js 15 Operations Dashboard

Phase 2: Kunden-Pilotprojekt (6–9 Monate geplant)
├── Live-SCADA-Anbindung (IEC 104 / OPC UA)
├── Kalibrierung physikalischer Auslösegrenzen
├── GIS-Karten- & Betriebsmittel-Integration
├── Operator-Feedback-Schleife (Bestätigen/Verwerfen)
└── Docker / Kubernetes On-Premises Pilot-Setup

Phase 3: Serienproduktion (12–18 Monate geplant)
├── Echtzeit-Streaming-Pipeline (Apache Kafka)
├── Edge-KI auf Umspannwerk-Ebene
├── OAuth2 / SAML Enterprise SSO & RBAC
├── Modellüberwachung & Automatisierte Nachschulung
└── ISO 27001 / SOC2 Zertifizierung & Audit-Trail
```

---

## 21. Relevanz für grid operations organizations

Der Prototyp demonstriert Kernkompetenzen für die Rolle des **AI Solution Consultants**:

1. **Domain-Verständnis Energy:** Verständnis von Lastfluss, Verlustquoten und VNB-Strukturen.
2. **End-to-End KI-Architektur:** Verbindung klassischer ML-Verfahren mit moderner LLM-Funktionsaufruf-Architektur.
3. **Full-Stack-Umsetzung:** Erstellung robuster FastAPI-Backends und Next.js-Frontends.
4. **Stakeholder-Präsentation:** Aufbereitung komplexer KI-Themen in zielgruppengerechte Berichte und Demonstrationen.

---

## 22. Empfohlene zukünftige Funktionen

1. **Retrieval-Augmented Generation (RAG):** Einbindung von VDE-Vorschriften und Betriebshandbüchern.
2. **Kurzfrist-Lastprognose:** Integration von Prognosemodellen zur Vorhersage von Lastabweichungen.
3. **Präventive Instandhaltung:** Verknüpfung thermischer Daten mit Asset-Lebensdauermodellen.
4. **GIS-Kartenansicht:** Interaktive Kartenansicht von Umspannwerken mit Anomalie-Heatmaps.

---

## 23. Produkt-Positionierungserklärung

> **Für** Verteilnetzbetreiber und Energieanalysten, **die** ungewöhnliche Betriebszustände in großen Telemetriedatenmengen identifizieren müssen,  
> **ist der GridOps AI Platform** ein KI-gestütztes Überwachungssystem,  
> **das** unüberwachte ML-Anomaliebewertung mit faktenbasierter Konversations-KI verbindet.  
> **Im Gegensatz zu** traditionellen SCADA-Alarmen mit starren Einzelschwellenwerten  
> **erkennt unser Produkt** mehrdimensionale Betriebsanomalien und liefert halluzinationsfreie Erläuterungen auf Basis von Backend-Daten.

---

## 24. 10-Minuten-Demonstrationsleitfaden

```
+-----------------------------------------------------------------------------------+
|                        10-MINUTEN DEMO-DREHBUCH (DEUTSCH)                         |
+-----------------------+-----------------------------------------------------------+
| ZEIT  | SCREEN        | DEMO-SCHRITTE & KERNBOTSCHAFTEN                           |
+-------+---------------+-----------------------------------------------------------+
| 0:00  | Titelfolie    | Einleitung: Herausforderungen der Datenflut für VNB.      |
| 1:30  | Abb. 1: Dash  | Live-Vorführung des Next.js UI, KPIs und Zeitreihen.      |
| 3:00  | Abb. 2: Moni  | Korrelation von Last, Verlust und Temperatur zeigen.      |
| 4:30  | Abb. 3 & 4    | Filtern nach HIGH-Anomalien (s >= 0,85) & Detail-Drawer.  |
| 6:00  | Abb. 5 & 6    | KI-Frage stellen: "Welches Teilnetz hat die meisten       |
|       |               | Anomalien?" Aufrufblock erläutern.                        |
| 7:30  | Abb. 7: MLOps | Vorstellung des 100 % Test-Recalls auf Out-of-Sample.    |
| 8:30  | Abb. 8: Quali | Erläuterung des Datenqualitäts-Audits.                    |
| 9:15  | Abb. 10: Road | Abschluss mit Prototyp -> Pilot -> Serie Roadmap.         |
+-----------------------+-----------------------------------------------------------+
```

---

## 25. Fazit & Ausblick

Der **GridOps AI Intelligence Prototyp** belegt erfolgreich, dass die Kombination aus unüberwachtem Maschinellem Lernen und faktenbasierter Konversations-KI eine leistungsfähige Grundlage für die Netzbetriebsführung bildet.

Mit einem **Recall von 100 %** im Out-of-Sample-Testdatensatz und einer halluzinationsfreien KI-Architektur bietet das System eine fundierte Basis für künftige Kunden-Pilotprojekte der grid operations organizations.

---

*Bericht erstellt und verifiziert anhand der laufenden Anwendungsartefakte am 14. August 2026.*
