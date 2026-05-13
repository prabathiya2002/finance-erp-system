# ERP Finance Module - Installation and Setup Guide

## 1. Purpose
This guide describes how to install and run ERP Finance Module on Windows.

## 2. Distribution Types
- Setup installer: recommended for end users
- Portable executable: run without installation

Current recommended installer output examples:
- ERP-Finance-Setup-0.1.0-fix8.exe

## 3. System Requirements
- Windows 10/11 (64-bit)
- Minimum 8 GB RAM recommended
- Minimum 2 GB free disk for app + runtime data
- User permission to install desktop software

## 4. Included Runtime Components
The desktop package can include:
- Backend Spring Boot JAR
- Bundled Java runtime
- Bundled MongoDB binaries

## 5. End-User Installation Steps (Setup EXE)
1. Run ERP-Finance-Setup-<version>.exe.
2. Complete installer wizard.
3. Launch ERP Finance from desktop/start menu.
4. Sign in using provided credentials.

If Windows SmartScreen appears:
- Click More info
- Click Run anyway

## 6. Portable Mode (Optional)
1. Copy portable EXE to target laptop.
2. Run EXE directly.
3. No traditional install wizard is expected in portable mode.

## 7. Build and Packaging Commands (Project Team)

From desktop folder:

```powershell
npm run build:frontend
npm run build:backend
npm run prepare:app:bundle-all
npx electron-builder --win nsis
```

Custom output example:

```powershell
npx electron-builder --win nsis --config.directories.output=dist-setup-fix8 --config.win.artifactName=ERP-Finance-Setup-0.1.0-fix8.exe
```

## 8. First Run Validation Checklist
- App launches without crash
- Sign in works
- Sidebar icons visible
- Company Settings save works
- Financial Reports load
- Invoice Templates load

## 9. Known Environment Notes
- Rebuilding into an already open output folder may fail due locked files.
- Use a new output folder name for repeated packaging attempts.

## 10. Backup and Recovery
- Preserve MongoDB data directory if migrating machines.
- Keep installer and version notes for rollback.

## 11. Uninstall
Use Windows installed applications list to uninstall setup-based release.
