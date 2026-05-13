# ERP Finance Desktop Installer

This folder builds a Windows installer (.exe) for ERP Finance.

## Prerequisites
- Node.js 20+
- Java 17+ available on PATH (for runtime)
- Maven available on PATH

## Build Installer (VS Code terminal)

```powershell
Set-Location "c:\D_Drive\INTERNSHIP\Fintech.Task 2\Erp_Finance\desktop"
npm install
npm run dist
```

Installer output:
- `desktop/dist/ERP-Finance-Setup-0.1.0.exe`

## What `npm run dist` does
1. Builds Angular frontend (`../frontend`)
2. Builds Spring Boot backend jar (`../backend`)
3. Copies frontend + backend artifacts into `desktop/app`
4. Creates NSIS Windows installer using Electron Builder

## Run Desktop App without installer (for quick test)

```powershell
Set-Location "c:\D_Drive\INTERNSHIP\Fintech.Task 2\Erp_Finance\desktop"
npm install
npm run build:frontend
npm run build:backend
npm run dev
```

## Notes
- App expects backend at local `http://127.0.0.1:8080` (auto-started by desktop app).
- Current setup requires Java 17+ on target PC.
- For true zero-dependency install, next step is bundling a JRE inside installer.
