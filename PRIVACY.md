# Privacy Policy — Tapewarp

**Last updated: 2024**

## Summary

Tapewarp does not collect, transmit, or share any personal data or usage information.

## What data is stored

Tapewarp stores the following data **locally on your device only**, using the browser's built-in `chrome.storage.local` API:

- **A/B loop points** (start and end times in seconds) for YouTube videos you have set loops on.
- **Playback rate** associated with saved loops.
- **Varispeed preference** associated with saved loops.
- **A global on/off toggle** indicating whether the extension is enabled.

This data is keyed by YouTube video ID and never leaves your browser. It is not synced, not sent to any server, and not shared with any third party.

## What data is NOT collected

- No personal identifiers (name, email, IP address, etc.)
- No browsing history or watch history
- No YouTube account information
- No analytics or telemetry of any kind
- No crash reports
- No usage statistics

## Permissions used

| Permission | Why it is needed |
|------------|-----------------|
| `storage` | To save loop points and settings locally in `chrome.storage.local`. |
| `https://www.youtube.com/*` | To inject the content script that controls the `<video>` element on YouTube watch pages. The extension reads the video's current time and adjusts `playbackRate`. No data is exfiltrated. |

## Third-party services

None. The extension makes no network requests of its own.

## Changes to this policy

If this policy changes, the updated version will be published at the same URL with an updated date.

## Contact

For questions, open an issue on the project's GitHub repository.
