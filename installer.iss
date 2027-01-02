; SPDX-License-Identifier: LicenseRef-KRB-Source-Available
; Copyright (c) 2026 Khemraj Bhattarai
#define AppVersion "0.5.0"

[Setup]
AppId={{C9D58B3E-8C41-4E79-8C6F-6E0B9C6A3E21}
AppName=Type-Mala
AppVersion={#AppVersion}
AppPublisher=KRB · Khemraj Bhattarai
AppPublisherURL=https://github.com/khemraj73-coder/Type-Mala
DefaultDirName={autopf}\Type-Mala
DefaultGroupName=Type-Mala
UninstallDisplayIcon={app}\Type-Mala.exe
OutputDir=dist-installer
OutputBaseFilename=Type-Mala-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
SetupIconFile=assets\icon\icon.ico
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"

[Files]
Source: "dist\Type-Mala\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\Type-Mala"; Filename: "{app}\Type-Mala.exe"
Name: "{autodesktop}\Type-Mala"; Filename: "{app}\Type-Mala.exe"; Tasks: desktopicon

[Run]
Filename: "{app}\Type-Mala.exe"; Description: "Launch Type-Mala"; Flags: nowait postinstall skipifsilent
