import type { Page } from '@playwright/test'

import { expect, test } from './test'

test('zooms and unzooms an image after client-side navigations', async ({ testPage }) => {
  await testPage.goto('view-transitions')

  const actions = [() => testPage.page.getByRole('link', { name: 'Next page' }).click(), () => testPage.page.goBack()]

  for (const action of actions) {
    await waitForClientNavigation(testPage.page, action)

    await expect(testPage.getNthImage(0)).toBeZoomedAfterClick()

    await testPage.closeZoomedImage()

    await expect(testPage.getZoomedImage()).not.toBeAttached()
  }
})

test('zooms an image after navigating back while an image is zoomed', async ({ testPage }) => {
  await testPage.goto('view-transitions')

  await waitForClientNavigation(testPage.page, () => testPage.page.getByRole('link', { name: 'Next page' }).click())

  await expect(testPage.getNthImage(0)).toBeZoomedAfterClick()

  await waitForClientNavigation(testPage.page, () => testPage.page.goBack())

  await expect(testPage.getZoomedImage()).not.toBeAttached()
  await expect(testPage.getNthImage(0)).toBeZoomedAfterClick()
})

async function waitForClientNavigation(page: Page, action: () => Promise<unknown>) {
  await Promise.all([
    page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          // Zoomable images are set up when the browser is idle.
          document.addEventListener('astro:page-load', () => requestIdleCallback(() => resolve()), { once: true })
        }),
    ),
    action(),
  ])
}
