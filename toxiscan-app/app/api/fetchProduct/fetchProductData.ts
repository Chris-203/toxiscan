import type { OpenFoodFactsResponse, Product } from "@/types/product";

const HEADERS = {
  "User-Agent": "Toxiscan/1.0 (https://toxiscan.com; contact@toxiscan.com)",
};
const TIMEOUT_MS = 8000;

async function fetchWithRetry(
  url: string,
  retries = 2
): Promise<OpenFoodFactsResponse> {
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
      return (await response.json()) as OpenFoodFactsResponse;
    } catch (error) {
      clearTimeout(timer);
      if (i === retries) throw error;
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)));
    }
  }
  throw new Error("Failed to fetch product data");
}

export async function fetchProductData(
  barcode: string
): Promise<Product | null> {
  try {
    const data = await fetchWithRetry(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`
    );

    if (data.status === 1 && data.product) {
      return data.product;
    }

    console.error("Product not found:", barcode);
    return null;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error fetching product data:", message);
    return null;
  }
}
