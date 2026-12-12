# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""PyInstaller entry point that imports Type-Mala as an installed package."""
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent / "src"))

from type_mala.__main__ import main

if __name__ == "__main__":
    main()
