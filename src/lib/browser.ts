import { chromium } from 'playwright';

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** Only local targets by default, to prevent SSRF through the agent. */
export function assertAllowedUrl(raw: string): URL {
  const url = new URL(raw);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only http(s) URLs are allowed');
  }
  if (!LOCAL_HOSTS.has(url.hostname) && process.env.ALLOW_REMOTE_AUDIT !== '1') {
    throw new Error(`Host "${url.hostname}" is not allowed. Set ALLOW_REMOTE_AUDIT=1 to audit remote hosts.`);
  }
  return url;
}

export async function captureAriaSnapshot(url: URL, timeoutMs = 15_000): Promise<string> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(url.toString(), { waitUntil: 'networkidle', timeout: timeoutMs });
    return await page.locator('body').ariaSnapshot();
  } finally {
    await browser.close();
  }
}