import { chromium } from 'playwright';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function getCreds() {
  const path = join(__dirname, 'config.json');
  if (!existsSync(path)) throw new Error('config.json not found — run setup first');
  const cfg = JSON.parse(readFileSync(path, 'utf8'));
  if (!cfg.ebay?.username || !cfg.ebay?.password) throw new Error('eBay credentials not set in config.json');
  return cfg.ebay;
}

export async function autoBuy(listingUrl, onStatus) {
  const creds = getCreds();
  const status = msg => { console.log(`[buyer] ${msg}`); onStatus?.(msg); };

  const browser = await chromium.launch({
    headless: false,
    args: ['--disable-blink-features=AutomationControlled'],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
  });

  const page = await context.newPage();

  try {
    // ── Step 1: Go to listing ──────────────────────────────────
    status('Opening listing...');
    await page.goto(listingUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(1500);

    // ── Step 2: Click Buy It Now ───────────────────────────────
    status('Looking for Buy It Now button...');
    const binSelectors = [
      'a.x-bin-action__btn',
      '[data-testid="ux-call-to-action"]',
      'a[aria-label*="Buy It Now"]',
      '#binBtn_btn',
      'a:has-text("Buy It Now")',
    ];

    let clicked = false;
    for (const sel of binSelectors) {
      try {
        const btn = page.locator(sel).first();
        if (await btn.isVisible({ timeout: 2000 })) {
          await btn.click();
          clicked = true;
          status('Clicked Buy It Now');
          break;
        }
      } catch {}
    }

    if (!clicked) {
      await browser.close();
      return { ok: false, error: 'Could not find Buy It Now button — listing may be auction-only or sold.' };
    }

    await page.waitForTimeout(2000);

    // ── Step 3: Sign in if redirected ─────────────────────────
    const currentUrl = page.url();
    if (currentUrl.includes('signin') || currentUrl.includes('sign-in')) {
      status('Signing into eBay...');

      // Username
      try {
        await page.fill('#userid', creds.username, { timeout: 5000 });
        await page.click('#signin-continue-btn');
        await page.waitForTimeout(1500);
      } catch {
        await page.fill('input[name="userid"]', creds.username);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(1500);
      }

      // Password
      try {
        await page.fill('#pass', creds.password, { timeout: 5000 });
        await page.click('#sgnBt');
        await page.waitForTimeout(3000);
      } catch {
        await page.fill('input[name="pass"]', creds.password);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(3000);
      }

      // Check for 2FA / device verification
      const postUrl = page.url();
      if (postUrl.includes('challenge') || postUrl.includes('verify') || postUrl.includes('2fa')) {
        status('⚠️ 2FA or device verification required — complete it in the browser window');
        // Wait up to 90 seconds for user to complete 2FA
        await page.waitForURL(url => !url.href.includes('challenge') && !url.href.includes('verify'), {
          timeout: 90000,
        }).catch(() => {});
      }

      status('Signed in — continuing to checkout...');
      await page.waitForTimeout(2000);
    }

    // ── Step 4: Review & confirm ───────────────────────────────
    status('On checkout page — confirming order...');
    await page.waitForTimeout(1500);

    const confirmSelectors = [
      '[data-testid="CONFIRM_AND_PAY"]',
      '#confirm-and-pay-single-btn',
      '.place-order-btn',
      'button:has-text("Confirm and pay")',
      'button:has-text("Place order")',
      'button:has-text("Submit order")',
      '#payNowBtn',
    ];

    let confirmed = false;
    for (const sel of confirmSelectors) {
      try {
        const btn = page.locator(sel).first();
        if (await btn.isVisible({ timeout: 2000 })) {
          const btnText = await btn.textContent();
          status(`Found confirm button: "${btnText?.trim()}" — clicking...`);
          await btn.click();
          confirmed = true;
          break;
        }
      } catch {}
    }

    if (!confirmed) {
      status('⚠️ Could not auto-confirm — browser is open, please complete manually');
      // Leave browser open for manual completion
      return { ok: false, error: 'manual', browserOpen: true };
    }

    await page.waitForTimeout(3000);

    // ── Step 5: Check for order confirmation ──────────────────
    const finalUrl = page.url();
    const pageText = await page.textContent('body').catch(() => '');
    const success =
      finalUrl.includes('checkout/done') ||
      finalUrl.includes('order') ||
      pageText.includes('Order placed') ||
      pageText.includes('You bought') ||
      pageText.includes('Confirmation');

    if (success) {
      const orderMatch = pageText.match(/\b(\d{12,})\b/);
      const orderId = orderMatch?.[1] || 'confirmed';
      status(`✅ Order placed! ID: ${orderId}`);
      await browser.close();
      return { ok: true, orderId };
    }

    status('⚠️ Could not confirm success — check the browser window');
    return { ok: false, error: 'manual', browserOpen: true };

  } catch (err) {
    status(`❌ Error: ${err.message}`);
    try { await browser.close(); } catch {}
    return { ok: false, error: err.message };
  }
}
