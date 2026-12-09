"""Console-only entry point for the bundled, pinned TGWs Proxy core."""
from proxy.tg_ws_proxy import main
import sys
import re

if __name__ == '__main__':
    if '--secret-stdin' in sys.argv:
        sys.argv.remove('--secret-stdin')
        secret = sys.stdin.readline(128).strip()
        if not re.fullmatch(r'[a-fA-F0-9]{32}', secret):
            raise SystemExit('Invalid local proxy secret input')
        sys.argv.extend(['--secret', secret])
    main()
