# Third-party notices

No third-party fonts, sounds or JavaScript runtime packages are bundled. Python runtime dependencies are pywebview (BSD-3-Clause) and platformdirs (MIT). Development dependencies include pytest (MIT), Ruff (MIT), PyInstaller (GPL-2.0-or-later with bootloader exception; distribution implications must be reviewed) and jsdom (MIT), plus their transitive packages recorded in `package-lock.json` and the Python environment.

Audit the full transitive dependency tree and current licence texts before release. The requested permissive-only policy and PyInstaller licensing need reconciliation before shipping binaries. Development-only jsdom packages are not included in the Windows application bundle.
