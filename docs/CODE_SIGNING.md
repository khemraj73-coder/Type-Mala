# Windows Authenticode signing setup

The release workflow can sign the final `Type-Mala-Setup.exe` installer and verify its signature before publishing.

## Required repository Actions secrets

Configure these in GitHub: **Settings → Secrets and variables → Actions → New repository secret**.

- `WINDOWS_SIGNING_CERTIFICATE_BASE64`: Base64-encoded PFX/P12 Authenticode code-signing certificate.
- `WINDOWS_SIGNING_CERTIFICATE_PASSWORD`: Password protecting that PFX/P12 file.

Generate the Base64 value locally in PowerShell (do not commit the PFX or paste its private key into issues or source files):

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("C:\path\to\codesign.pfx")) | Set-Clipboard
```

Use a valid code-signing certificate issued by a trusted certificate authority and ensure its subject identifies the publisher. Protect the PFX and password. Rotate/revoke the certificate if it is exposed.

## Release behavior

- When both secrets are configured, the Windows release workflow signs the installer using SHA-256 and a timestamp authority, then runs SignTool signature verification.
- If either secret is absent, the generated release is marked as a **prerelease** and the installer remains unsigned.
- Never describe an unsigned prerelease as trusted or signed. Windows SmartScreen reputation may still take time to build even with a valid signature.
