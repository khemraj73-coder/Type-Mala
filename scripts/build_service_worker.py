# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
"""Regenerate web/service-worker.js PRECACHE from the files in web/ (dev tool)."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"


def main():
    version = re.search(r'APP_VERSION = "([^"]+)"', (WEB / "src" / "version.js").read_text()).group(1)
    files = sorted("./" + p.relative_to(WEB).as_posix() for p in WEB.rglob("*") if p.is_file() and p.name != "service-worker.js")
    sw = (WEB / "service-worker.js").read_text(encoding="utf-8")
    entries = ",\n".join(f'  "{f}"' for f in files)
    sw = re.sub(r"const PRECACHE = \[.*?\];", f'const PRECACHE = [\n  "./",\n{entries}\n];', sw, flags=re.DOTALL)
    sw = re.sub(r'const CACHE = "type-mala-v[^"]+";', f'const CACHE = "type-mala-v{version}";', sw)
    (WEB / "service-worker.js").write_text(sw, encoding="utf-8")
    print(f"service worker lists {len(files)} files for v{version}")


if __name__ == "__main__":
    main()
