# Third-party notices

This distribution includes the local network engine and configuration assets from [Flowseal/zapret-discord-youtube](https://github.com/Flowseal/zapret-discord-youtube), licensed under MIT.

Copyright (c) 2016–2026 bol-van
Copyright (c) 2024–2026 Flowseal

The included `WinDivert.dll` and `WinDivert64.sys` components are distributed under the WinDivert license, at the user's choice LGPLv3 or GPLv2. Sources and license terms: https://github.com/basil00/WinDivert.

The complete upstream MIT notice is included in `engine/LICENSE.txt` in the packaged build.

Versioned DPI profiles in `src/config/flowseal-1.10.4.json` are adapted from Flowseal 1.10.4 (strategy snapshot also matches commit `2401b7a13837139b0265632464ba563dddbf80d8`). They retain selected-service scope; broad IPSet/GameFilter and the original ALT5 are not imported. Reference BAT files and the upstream MIT notice are in `test/fixtures/flowseal-1.10.4/` and are never executed by Local Route.

# sing-box

Local Route bundles `sing-box` 1.14.8 for selective VLESS routing on Windows.
It is obtained from the official SagerNet release and distributed under its included license:
`engine/sing-box/sing-box-1.14.8-windows-amd64/LICENSE`.

# Zapret2

Optional versioned profiles use Flowseal/zapret-discord-youtube 2.0.0, including
winws2, Lua scripts, packet blobs and their MIT notice in `engine/zapret2`.
Release archive SHA-256: `d684dd566ff286a4c4fc5615e06455058859f01e98142e2853468a9509ac3d70`.
Old profiles continue to use the original `engine/bin/winws.exe`.
Broad IPSet and GameFilter profiles are not imported. ALT5 is held back pending
verification of SYN handling scope. YouTube WS is an explicit additional strategy.

# TGWs Proxy

The console-only Telegram component is built from Flowseal/tg-ws-proxy 1.12.0,
commit `3fc8b9ee984fc36f52d59b2323735dc8d681864d`, under MIT.
Source: https://github.com/Flowseal/tg-ws-proxy/tree/3fc8b9ee984fc36f52d59b2323735dc8d681864d
The upstream notice is bundled at `engine/tg-ws/LICENSE`.
Python and Python dependencies retain their notices in the bundled `_internal` directory.
The Local Route console wrapper accepts its secret via standard input, avoiding
exposure in the OS process command line; the upstream core is otherwise unchanged.
