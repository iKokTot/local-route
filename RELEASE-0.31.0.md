# Local Route 0.31.0 — Windows beta

Обновлены VPN-движок, DPI и платформа приложения. Для установки скачайте **Local-Route-Setup-0.31.0-x64.exe**, полностью завершите прежнюю версию через меню трея и установите новую. Настройки сохраняются.

**Что нового:** sing-box 1.14.8, Electron 45.6.2, отдельный Zapret2 2.0.0 и 24 новых DPI-варианта. Прежние 22 варианта остаются для совместимости и отката. Исправлен ложный статус запуска DPI; секрет Telegram передаётся через stdin. IPv6 включён в конфигурацию TUN независимо от результата определения сети.

**Проверки:** 188 тестов прошли, один пропущен. Пройдены реальные HTTPS-проверки VLESS и MTProto-проверки Telegram. Новый Zapret2 ещё требует проверки с повышенными правами в реальной сети; воспроизведение видео, голос и аварийные маршруты IPv6 не сертифицированы. Kill switch пока отсутствует. Установщик без цифровой подписи.

Исходники доступны в архивах GitHub; контрольная сумма установщика — в SHA256SUMS.txt.

Telegram: https://t.me/localroutedpi

МАКС: https://max.ru/channel_LocalRoute

## Technical details

- Official sing-box 1.14.8 replaces 1.14.2 in source, staging, configuration validation tests and the engine integrity manifest. Release ZIP SHA-256: `2d92eebbfe43cba7830eabac506309a97bf7ba6b2e8ba54543dc49baf3fb84f6`.
- Electron updated to 45.6.2; isolated sandbox/context isolation/encryption/process cleanup smoke passed.
- Separate Zapret2 2.0.0 engine, Lua and packet blobs. 23 scoped profiles plus an explicit Standard/YouTube WS variant. Original 22 autoselect variants remain as fallbacks. Previously saved IDs retain their old core and arguments. ALT5 is held back pending SYN scope verification; broad IPSet/GameFilter profiles are not imported.
- DPI startup now requires capture readiness, handles split output chunks and terminates an unready owned process instead of displaying a false success. External winws2 conflicts are detected alongside winws.
- TGWs secret is delivered through stdin, not OS command-line arguments. Updated console wrapper tested through the actual native supervisor; MTProto responses from DC2/DC4 verified separately.
- TUN always includes an IPv6 address so failed detection or later appearance of IPv6 does not deliberately leave that protocol outside TUN. Configuration validation passes with sing-box 1.14.8. Real Windows route behavior still needs elevated testing.

## Verification boundaries

Real VLESS diagnostic connections using the user's existing link passed for the control endpoint, TikTok, Instagram, X and ChatGPT; no secrets are included in this report. These are HTTP diagnostics, not full application/media tests.

Direct winws2 execution from the agent environment returns EACCES; therefore actual packet interception and YouTube/Discord playback with new profiles are NOT certified. Old working profiles are retained. User application/network settings were not replaced during preparation.

Still open: kill switch and IPv6/crash/sleep route matrix, separation of elevated networking from the UI, signed installer, public error-report receiver (current receiver is tailnet-only), further synchronous state-store/main-module work. These are not marked fixed by this release. A kill switch requires a persistent, scoped firewall/WFP implementation and verified emergency rollback; merely killing TUN or adding a process-local route does not provide that protection.

Existing VLESS secrets, subscriptions and settings are not bundled.
