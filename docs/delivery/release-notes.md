# ERP Finance Module - Release Notes

## Version
0.1.0

## Release Stream
This project used iterative fix builds to stabilize desktop packaging and user workflows.

## Highlights
- Improved accounting workflow reliability (AP/AR reverse and posting behaviors)
- Authentication and role-access improvements
- Desktop UI compatibility fixes across different laptops
- Installer and portable packaging hardening
- Offline icon compatibility via local bundling

## Key Changes by Area

### Security and Authentication
- Added robust sign-in behavior for username or email usage patterns.
- Improved user normalization and duplicate checks.

### AP/AR and Accounting Behavior
- Added/updated reverse invoice workflows in AP and AR.
- Improved reverse status handling in UI filters and metrics.
- Improved backend error propagation to frontend for actionable messages.

### Company Settings
- Added validation and clearer failure messages on save.
- Frontend now sanitizes payload and displays backend detail.

### Desktop and UI
- Fixed centered layout behavior for auth pages.
- Fixed transparent background regressions in desktop runtime.
- Improved small-window layout fit and vertical scroll behavior.

### Compatibility
- Replaced online icon dependency with local Font Awesome bundling.
- Improved cross-laptop reliability in offline/restricted-network environments.

## Packaging Notes
- Generated NSIS setup and portable artifacts across multiple fix outputs.
- For repeated builds, use fresh output folder names to avoid locked-file conflicts.

## Known Warnings
- Angular bundle-size budget warnings remain (non-blocking for build).

## Recommended Customer Delivery Build
- Use latest tested setup artifact from current dist setup output (example: fix8 stream).

## Upgrade Guidance
1. Install latest setup over old version or uninstall previous version first.
2. Validate sign-in, icons, company settings save, and financial reports after upgrade.
3. Keep prior installer for rollback if needed.
