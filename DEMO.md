# Roaster Demo Recording Checklist

## 1. Start the Production Demo Server
Run the production build and server on port `3001` (disables Next.js dev indicators and compilation overlays):

```bash
npm run demo
```

## 2. Prepare Chrome for Recording
- Use a clean Chrome profile with extensions disabled.
- Hide the bookmarks bar (`Ctrl+Shift+B`) and close all other tabs.
- Ensure browser zoom is set to `100%`.
- Launch Chrome in app mode (no tab strip or address bar) at `1440x900`:
  - **macOS / Linux**:
    ```bash
    chrome --app=http://localhost:3001 --window-size=1440,900
    ```
  - **Windows (PowerShell)**:
    ```powershell
    & "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://localhost:3001 --window-size=1440,900
    ```

## 3. Recording Settings & Flow
- Record at **1440x900, 60fps**.
- Run through the core demo flow:
  1. Start on the **Home hero** (`http://localhost:3001`).
  2. Click a **sample chip** (e.g., `Cal.com · 68`).
  3. **Scroll** through the result page (Score hero → Pillar summary → Conversion breakdown → Hero copy rewrites → Extracted data accordion).
  4. Navigate **back** to Home.
