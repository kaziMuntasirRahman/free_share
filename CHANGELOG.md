# Changelog

## v0.1.0 — 2026-12-05

### Added
- Search inbox messages by sender or title, and outbox messages by recipient or title.
- Anonymous-only filter for inbox and outbox.
- Sort inbox and outbox by newest first, oldest first, or title A–Z.
- Empty states for inbox and outbox when there are no messages or no search matches.

### Fixed
- Inbox and Outbox rows now use a stable key instead of the message object.
- Each message modal now has a unique id, so opening one message no longer toggles another row's modal.
- Outbox "To" column now shows the recipient instead of the sender.
- Added alt text to inbox/outbox message thumbnails.
