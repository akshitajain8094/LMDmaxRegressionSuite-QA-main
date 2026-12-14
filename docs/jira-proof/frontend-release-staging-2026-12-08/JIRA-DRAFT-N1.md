# Jira draft – N1 (#1093)

**Project:** PWA | **Type:** Bug | **Priority:** Medium | **Environment:** Staging web (staging.performance.lmdmax.com), Chrome
**Attach:** N1-wide-1280.png, N1-narrow-900.png

**Summary:** Sidebar: "Notes, Tasks & Announcements" does not wrap on a narrow window, and its chevron is missing or out of line

**Description**

The sidebar item "Notes, Tasks & Announcements" (#1093) does not behave as expected when the sidebar is expanded. The label should wrap onto two lines when needed, and its chevron should stay in the same place as the other chevrons.

**Steps to reproduce**

1. Log in as Owner/Admin (AQWA).
2. Expand the sidebar (click the logo area at the top left).
3. Look at the "Notes, Tasks & Announcements" row at a laptop width (1280 px).
4. Make the window narrow (about 900 px wide) and look again.

**Actual result**

* **1280 px:** the label is on one line and the chevron sits further right than the chevrons of "Chat" and "Other Actions", at the right edge of the sidebar (N1-wide-1280.png).
* **900 px:** the label stays on one line, shrinks and runs to the right edge of the sidebar. **The chevron is not shown at all**, but "Chat" and "Other Actions" still show theirs (N1-narrow-900.png).

**Expected result**

* The label wraps onto two lines when there is not enough room.
* The chevron is always shown, lined up with the other chevrons.
* Nothing is cut off or overlapping, at any width.
