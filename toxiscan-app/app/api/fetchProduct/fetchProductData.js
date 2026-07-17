const HEADERS = {
  "User-Agent": "Toxiscan/1.0 (https://toxiscan.com; contact@toxiscan.com)",
};
const TIMEOUT_MS = 8000;
async function fetchWithRetry(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        headers: HEADERS,
        signal: controller.signal,
        next: { revalidate: 3600 },
      });
      clearTimeout(timer);
      if (response.status === 503 && i < retries) {
        await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
        continue;
      }
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      return await response.json();
    } catch (error) {
      clearTimeout(timer);
      if (i === retries) throw error;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
}
export async function fetchProductData(barcode) {
  try {
    const data = await fetchWithRetry(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`
    );
    if (data.status === 1) {
      return data.product;
    } else {
      console.error("Product not found:", barcode);
      return null;
    }
  } catch (error) {
    console.error("Error fetching product data:", error.message);
    return null;
  }
}
