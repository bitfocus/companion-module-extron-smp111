# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.
- The connection status shows when the password is wrong or missing.

### Changed

- Moved to the current Companion module API.
- The feedbacks use the normal button style settings. The colours of existing buttons are kept.
- The password is stored as a secret.

### Fixed

- The `recordStatus` variable said "Pasued" instead of "Paused". Check your buttons and triggers if they compare it with that text.

## [1.0.5]

- Last release for Companion 2.
