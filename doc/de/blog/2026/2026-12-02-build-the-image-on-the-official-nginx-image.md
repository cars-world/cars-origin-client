<!--
@license
Copyright (c) rljson

Use of this source code is governed by terms that can be
found in the LICENSE file in the root of this package.
-->

# Das Image auf dem offiziellen nginx-Image bauen

## Motivation

- Das Image von `cars-origin-client` 0.2.0 führt nginx 1.30.6 aus
  `nginxinc/nginx-unprivileged:1.30-alpine` aus
- Sechs hohe Befunde in nginx 1.30.6 sind in nginx 1.30.7 behoben, aber
  `nginx-unprivileged` hat keinen Build neuer als 1.30.6 (2026-10-19)
- Das offizielle `nginx:1.30-alpine` liefert seit 2026-11-25 nginx 1.30.8
- Nach einer neuen Version konnte ein Browser die alte Seite und das alte
  Skript behalten: nginx sandte kein `Cache-Control`

## Strategie

- Plan:
  [switch_clients_to_official_nginx](https://github.com/cars-world/cars-pm/blob/main/doc/2026-Q4/tickets/2026-12-02-switch_clients_to_official_nginx-build-the-clients-on-the-official-nginx-image.md)
- Auf dem offiziellen `nginx:1.30-alpine` bauen und alles halten, was der
  Container verspricht: uid 1000, Port 8080, `GET /health`, keine
  Capabilities
- nginx lässt den Browser die Seite und ihr Skript neu prüfen

## Das offizielle Basis-Image

- Das offizielle Image startet nginx als root und wechselt zum Nutzer
  `nginx`; als uid 1000 braucht es drei Änderungen in einem
  `RUN`-Schritt:
  - die `user`-Direktive der `nginx.conf` entfällt
  - die PID-Datei liegt in `/tmp/nginx.pid`
  - die Standard-Site auf Port 80 entfällt; die Site aus
    `docker/default.conf.template` ist die einzige
- `apk upgrade --no-cache` bleibt: es holt Alpine-Fixes, die nach dem
  Basis-Image erschienen
- `/etc/nginx/conf.d`, `/var/cache/nginx` und die Seite gehören wie
  bisher uid 1000
- Ohne die Standard-Site überspringt der Entrypoint seinen IPv6-Schritt
  und schreibt nur die Site der Vorlage

## Cache-Control

- `location /` ergänzt `Cache-Control: no-cache` für die Seite und ihr
  Skript
- Der Browser behält beide, fragt nginx aber bei jedem Laden mit dem
  `ETag`; eine unveränderte Datei kostet ein `304`, eine neue Version
  kommt sofort an
- `/health` und `/api/` bleiben ohne den Header

## Ergebnis

- Lokal die Laufzeit-Stufe als uid 1000 ohne Capabilities: nginx 1.30.8,
  `/health` antwortet 200, die Seite und das Skript tragen
  `Cache-Control: no-cache`
- Trivy findet keinen der sechs nginx-Befunde in `nginx:1.30.8-alpine`;
  seine übrigen hohen Befunde sind Alpine-Pakete, die `apk upgrade`
  aktualisiert
- `vite` 8.4.1

## Offene Punkte

- Das Image selbst baut der Workflow auf `main`; sein Scan zeigt, ob die
  Alpine-Pakete dieses Tages sauber sind
- Ein regelmäßiger Neubau holte Alpine-Fixes ohne Release
