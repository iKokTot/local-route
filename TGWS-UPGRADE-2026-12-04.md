# Telegram core upgrade — Local Route 0.30.2

## Source and build

- Flowseal/tg-ws-proxy v1.12.0, commit `3fc8b9ee984fc36f52d59b2323735dc8d681864d`.
- Source: https://github.com/Flowseal/tg-ws-proxy/tree/3fc8b9ee984fc36f52d59b2323735dc8d681864d
- Console entry: `scripts/tg-entry.py`; no upstream GUI or second tray.
- Windows x64, Python 3.12; build environment recorded in `scripts/telegram-build-requirements.txt`.
- Core dependency versions follow upstream: cryptography 46.0.5, psutil 7.0.0, httpx 0.28.1. GUI dependencies are not needed by the console entry.
- MIT license and dependency notices are included in `engine/tg-ws`.
- Directory integrity is recorded in `src/config/engine-lock.json` and checked when staging and packaging.

Rebuild into a new output directory, using a clean virtual environment with the recorded requirements and the pinned upstream checkout:

```powershell
python -m PyInstaller --noconfirm --clean --onedir --console --noupx --name local-route-tg --paths work/tg-ws-upstream --distpath work/tg-1.12.0-dist --workpath work/tg-1.12.0-build --specpath work scripts/tg-entry.py
```

Include upstream LICENSE in the resulting directory before reviewing its manifest. Keep the previous engine as a backup; do not merge binary directory trees, which can retain obsolete dependencies.

## Behavior

Existing loopback port, encrypted secret, Telegram connection URL and pool size remain compatible. External TGWs traffic still goes directly, independently of VPN.

The interface reports local listener readiness without claiming Telegram messaging works. Connection failures from the current managed process produce translated warnings. Actual received packet counts in subsequent upstream WS session logs clear the warning. Pool warmup and empty sessions do not clear it. This is passive log interpretation, not continuous end-to-end health monitoring; a different DC or media route can still fail.

## Verification

- New binary starts and accepts the existing command-line arguments.
- Isolated process on a temporary loopback port, fresh disposable secret, two parallel unauthenticated MTProto `req_pq_multi` requests via Telethon 1.42.0: DC2 and DC4 returned valid `ResPQ` responses with matching nonces, approximately 3.6 seconds each. No Telegram account, API credentials or existing application settings were used.
- The first CF attempts timed out; fallback domains then returned responses. Therefore a timeout alone does not establish a total outage.
- Temporary test process was stopped; the installed application was not replaced or restarted.
- Tests cover warning translation, actual packet evidence, local port checks and UI distinction between local readiness and recorded network failures.
- Runtime smoke: Electron sandbox, context isolation, Windows encryption round trip, no renderer errors and owned-process cleanup passed.

Not verified: Telegram Desktop chat/media/call behavior, all DCs, all providers, long-running stability. Upstream issue reports still include failures on 1.12.0; this update cannot guarantee availability on every network.
