// /support/thanks (FEATURES.md THX-*): what Stripe's return URL shows for each gift type.
import { test, expect, supportLinks } from './fixtures.mjs';

test('THX-01 no type: just the thanks, no portal note', async ({ page }) => {
  await page.goto('/support/thanks/');
  await expect(page.locator('h1')).toContainText('Thank you');
  // Owner, 2026-12-28: animal rights first, then mindfulness.
  await expect(page.locator('.lead')).toContainText(/primarily to my animal rights work, and also to my work spreading mindfulness/);
  await expect(page.locator('#monthly-note')).toBeHidden();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
});

test('THX-02 one-time gift: the thanks, and no ask to give monthly', async ({ page }) => {
  await page.goto('/support/thanks/?type=once');
  await expect(page.locator('h1')).toContainText('Thank you');
  await expect(page.locator('#monthly-note')).toBeHidden();
  await expect(page.locator('main')).not.toContainText(/a month|monthly (gift|support)\?/i, { useInnerText: true });
  await expect(page.locator('main a[href*="stripe.com"]:visible')).toHaveCount(0);
});

test('THX-06 monthly via a Payment Link (no session_id): the portal link is the Payment Link portal', async ({ page }) => {
  await page.goto('/support/thanks/?type=monthly');
  await expect(page.locator('#monthly-note')).toBeVisible();
  await expect(page.locator('#portal-link')).toHaveAttribute('href', supportLinks.portalUrl);
});

test('THX-07 monthly via the Worker (session_id): the portal link is the Worker account portal', async ({ page }) => {
  await page.goto('/support/thanks/?type=monthly&session_id=cs_test_e2e');
  await expect(page.locator('#portal-link')).toHaveAttribute('href', supportLinks.checkout.portalUrl);
});

test('THX-08 Stripe returns without the trailing slash; the redirect keeps type and session_id', async ({ page }) => {
  await page.goto('/support/thanks?type=monthly&session_id=cs_test_e2e');
  await expect(page).toHaveURL(/\/support\/thanks\/\?type=monthly&session_id=cs_test_e2e$/);
  await expect(page.locator('#portal-link')).toHaveAttribute('href', supportLinks.checkout.portalUrl);
});

test('THX-09 an unknown type shows no portal note', async ({ page }) => {
  await page.goto('/support/thanks/?type=<script>');
  await expect(page.locator('#monthly-note')).toBeHidden();
});
