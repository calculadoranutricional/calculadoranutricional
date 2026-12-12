# E2E Execution via AI Studio Build `computer-use`

When verifying scenarios interactively inside Google AI Studio Build:

1. **Prerequisites:**
   - Dev server running on `http://localhost:3000` (`restart_dev_server` if recent changes were made).
   - Headless Chromium and `playwright-cli` are pre-installed in the container.

2. **Core Verification Commands:**
   ```bash
   # Open the application
   playwright-cli open http://localhost:3000

   # Fast, token-efficient accessibility DOM snapshot
   playwright-cli snapshot

   # Fill inputs and click buttons using snapshot refs
   playwright-cli fill <ref> "test-value"
   playwright-cli click <ref>

   # Visual verification
   playwright-cli screenshot --filename=.playwright-cli/verification-desktop.png
   ```

3. **Responsive Checks:**
   - Verify mobile viewport (`390x844`) when responsive navigation or layouts are modified:
     ```bash
     playwright-cli resize 390 844
     playwright-cli snapshot
     ```

4. **Console & Error Integrity:**
   - Check `playwright-cli console` to ensure zero uncaught JavaScript errors or unhandled promise rejections.
