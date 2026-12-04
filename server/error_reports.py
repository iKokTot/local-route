import json
import os
import re
import sqlite3
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer

MESSAGES = {
    "dpi": "Движок DPI завершился неожиданно",
    "vpn": "Движок VPN завершился неожиданно",
    "telegram": "Прокси Telegram завершился неожиданно",
    "test": "Проверка связи с сервером отчётов",
}


class Collector(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_POST(self):
        self.connection.settimeout(5)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if self.path != "/reports":
                self.send_error(404)
                return
            if not 0 < size <= 1024 or self.headers.get_content_type() != "application/json":
                raise ValueError()
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict) or set(data) != {"version", "component", "exitCode"}:
                raise ValueError()
            version, component, code = (data[k] for k in ("version", "component", "exitCode"))
            if not isinstance(version, str) or not re.fullmatch(r"[0-9]{1,6}(\.[0-9]{1,6}){2}", version):
                raise ValueError()
            if not isinstance(component, str) or component not in MESSAGES:
                raise ValueError()
            if code is not None and (type(code) is not int or not -(2**31) <= code < 2**32):
                raise ValueError()
        except (ValueError, OSError):
            self.send_error(400)
            return

        with sqlite3.connect(os.environ.get("REPORT_DB", "reports.sqlite3")) as db:
            db.execute("CREATE TABLE IF NOT EXISTS reports (received_at TEXT, version TEXT, component TEXT, exit_code INTEGER, message TEXT)")
            db.execute("DELETE FROM reports WHERE received_at < datetime('now', '-30 days')")
            db.execute("INSERT INTO reports VALUES (?, ?, ?, ?, ?)", (
                datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S"), version, component, code, MESSAGES[component]
            ))
            db.execute("DELETE FROM reports WHERE rowid <= (SELECT MAX(rowid) - 10000 FROM reports)")
        self.send_response(204)
        self.end_headers()


if __name__ == "__main__":
    os.umask(0o077)
    HTTPServer(("127.0.0.1", 18764), Collector).serve_forever()
