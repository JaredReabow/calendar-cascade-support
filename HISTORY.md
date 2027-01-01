# CalendarCascade website history

## 28 December 2026

Added a compact Windows and Linux desktop section to the product page with links to the verified Microsoft Store listing and ARM64 Snapcraft listing. Kept the Mac product story, demo, screenshots and App Store calls to action intact.

Expanded support and privacy guidance with platform-specific setup and data-handling details for the Microsoft Store and Snapcraft editions. The copy describes their local iCalendar (.ics) workflow without claiming Mac-only features or universal feature parity.

## 27 December 2026

The App Store marketing URL previously opened a directory of links. The website now opens with a product tour, an App Store download link, screenshots, a hands-on sample timeline, desktop widget examples and setup answers. The support and privacy URLs stay the same.

The sample day was built offscreen on an M2 MacBook Air with the app’s SwiftUI row, sidebar, timeline and widget views, a fixed date and fictional events. The surrounding window frame, pointer, titles and landscape are presentation artwork. The renderer had no EventKit or app container reader. All nine source PNGs matched their hashes on the Mac. Only the web exports are part of this site.

The tour has 550 frames at 25 fps, a 1600 × 900 H.264 video stream and a text walkthrough on the page. The complete file decoded successfully. Chromium and WebKit passed the local browser checks. The App Store links were checked against the public Australian and US listings for app 6768040449.

## 27 December 2026 · Video delivery

Playback on the public connection spent long periods buffering the initial 4.2 MB video. Replaced continuous camera moves with direct cuts between the same views and retained the animated pointer, control changes and widget entrance. The final 1280 × 720 H.264 file runs for the same 22 seconds at 25 fps and weighs about 0.56 MB.

## 29 December 2026 · Desktop preview

The Windows and Linux section now includes the 1440 × 940 CalendarCascade 1.0.9 Linux window published on the Snap Store. The image uses three fictional calendars, loads on demand and opens in the existing keyboard-accessible photo viewer.

## 29 December 2026 · Linux architecture support

The Snap Store now serves CalendarCascade 1.0.9 on AMD64 revision 7 and ARM64 revision 6. Both public downloads matched their publisher digests. The product, support and privacy pages name both architectures and use the same store listing. Local Chromium and WebKit checks passed at 14 widths, including the full 22-second tour, image zoom and keyboard navigation. Chromium also passed the accessibility scan.

## 29 December 2026 UTC · Guided setup and recovery

Added a keyboard-accessible computer picker above the full support article. The shortcuts lead to Mac Calendar, Reminders and widget help or local Windows and Linux imports, including empty timelines, filters, account settings and safe replacement of an older export. The existing links remain available and the guide works without JavaScript or file uploads.

Checked the instructions against Mac 1.0.8 and desktop 1.0.9 source. Local headless Chromium and WebKit passed the 14-width layout suite, script-free and scripted keyboard navigation, storefront link checks and complete 22-second tour. Chromium passed the accessibility scans. WebKit initially measured a stale legend width during resizing. Shortened the prompt and let the layout paint before measuring.

## 29 December 2026 UTC · Platform-specific support links

Selecting Windows or Linux now switches the top download link to that computer’s Store and brings the import steps directly below the picker. A link to a Mac answer keeps that answer available. Local Chromium and WebKit checks verified the selected Store destination, keyboard behaviour and narrow layouts with browser scripting enabled and disabled. Chromium passed the accessibility scans.

## 29 December 2026 UTC · Local report help

Added a shared support shortcut for the optional CalendarCascade 1.0.13 report. The guide explains how to check Mac timeline filters, recover unreadable Windows or Linux imports and review the text before sharing selected lines. Older versions link to the existing troubleshooting steps. The Mac access guide clarifies what a permission reset does and when to reopen the app.

Checked the labels and examples against the Swift and desktop source. The local Chromium and WebKit suite passed at 14 widths, including report navigation with scripting enabled and disabled, Store link checks and the complete 22-second tour. Chromium passed the accessibility scans.

## 31 December 2026 UTC · Windows setup and desktop downloads

Added a single keyboard-accessible download shortcut under the Mac badge and demo. It moves focus to the existing Windows and Linux Store cards. The Windows card describes guided setup and how to check for readable calendar imports after the release coordinator confirmed 1.0.13.0 in the Australian and US Microsoft Store listings for x64 and ARM64. The Linux card and its zoomable timeline remain unchanged.

Local Chromium and WebKit checks passed at 14 widths, including keyboard navigation to both Store links with and without JavaScript, image zoom, the full 22-second video and static fallback. Chromium passed the accessibility scans. Inspected the hero and download cards at 320 and 1280 pixels. Static checks verified 123 page references and found only the existing Store and email destinations outside the site.

## 31 December 2026 UTC · Hero font fallback

The public HTTPS page loaded both fonts and kept its two-line heading across 31 WebKit widths. The 1230-pixel WebKit file preview omitted both fonts. Blocking font requests over local HTTP reproduced the isolated “in” in WebKit and Chromium. Adjusted only the fallback face for the italic words in the opening headline and allowed them to wrap at larger text sizes.

Checked 320 through 1920 pixels with both fonts available, each blocked separately and both blocked together. No heading wrapped to three lines or overflowed at normal size. The 1230-pixel WebKit file preview now shows two lines. The full local Chromium and WebKit suite passed at 16 widths, with additional blocked-font checks including 150% text, keyboard navigation, zoom and complete playback. Chromium passed the accessibility scan.

## 1 January 2027 UTC · Mac diagnostics disclosures

Updated the privacy policy and support guide to explain how the random installation ID links optional usage and crash reports. Both pages describe the sharing settings and app details included in each report, what stays private and what happens to queued deliveries and receipts after opting out on Mac 1.0.8 and 1.0.9. The policy now takes effect on 1 January 2027.

Checked the fields against the Mac telemetry source and the toolbar and switch labels against builds 32 and 33. Added checks for both disclosures and their link. Local headless WebKit and Chromium passed at 16 widths, including keyboard navigation with and without scripts, blocked fonts, zoom and full 22-second playback. Chromium passed the accessibility scans.

## 1 January 2027 UTC · Linux setup and calendar checks

Updated the Linux download card after CalendarCascade 1.0.13 reached the stable Snap Store channel for AMD64 (revision 8) and ARM64 (revision 9). Checked the setup and summary labels against the desktop app. The card explains where to import an .ics file and how to check the counts of readable calendars and visible events.

Replaced the earlier check that kept these features off the Linux card. The new checks allow the platform label to appear in capitals and match the in-app labels exactly. Local headless WebKit and Chromium passed at 16 widths, including keyboard navigation with and without scripts, Store link checks, font fallback, zoom and full 22-second playback. Chromium passed the accessibility scans.

## 1 January 2027 UTC · Windows 1.0.14 setup help

Added the Microsoft Store update path for Windows users whose taskbar covers Back or Next at 200% scaling. The support guide explains how to open setup with F1 and move between steps with the arrow keys. It now covers the local report from 1.0.13 onwards on Windows and Linux and describes the Mac report only when Setup is available.

Checked the guidance against the recorded Windows 11 ARM64 Store upgrade to 1.0.14.0 and the desktop keyboard controls. Local headless Chromium and WebKit passed at 16 widths, including the new setup and report checks with and without scripts, keyboard navigation, Store links, blocked fonts, zoom and full 22-second playback. Chromium passed the accessibility scans.

## 1 January 2027 UTC · Mac Calendar access and Help

Clarified how to recheck Calendar access in Mac 1.0.9 and 1.0.13. Kept the reset optional and explained how to open the toolbar tour. Separate preview guidance for Mac 1.0.14 covers choosing Later when offered, returning to the app to recheck access, using Refresh and selecting CalendarCascade Help when Command-? opens macOS Help search.

Checked the steps against the Mac access guide, earlier toolbar labels and the recorded signed Mac 1.0.14 Help test. Local headless WebKit and Chromium passed at 16 widths, including version-specific Mac instructions with and without scripts, keyboard navigation, Store links, font fallback, zoom and full 22-second playback. Chromium passed the accessibility scans.

## 1 January 2027 UTC · Windows timeline and setup previews

Added the original 1920 × 1080 Windows 1.0.14 timeline and setup PNGs. The timelines align above their Store cards and stack on phones. The support page shows the Windows setup step beside its instructions. Both pages use the same keyboard-accessible viewer with full-size desktop zoom and direct image links when scripting is off.

Compared both PNGs byte for byte with the supplied captures and verified their SHA-256 digests. All 15 external references on the two pages matched the previous version. Inspected both sections at 375 and 1280 pixels and the phone zoom views in headless WebKit. Local WebKit and Chromium passed at 16 widths, including script-free links, native-size zoom, keyboard focus return and the full 22-second tour. Chromium also passed accessibility scans.
