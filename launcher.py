# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
"""PyInstaller entry point that imports Type-Mala as an installed package."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from type_mala.__main__ import main

if __name__ == "__main__":
    main()
