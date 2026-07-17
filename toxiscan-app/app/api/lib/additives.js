let cachedAdditives = null;
let cacheTimestamp = null;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour
const TIMEOUT_MS = 10000;

const HEADERS = {
  "User-Agent": "Toxiscan/1.0 (https://toxiscan.com; contact@toxiscan.com)",
};

async function fetchAdditivesTaxonomy() {
  if (cachedAdditives && cacheTimestamp && Date.now() - cacheTimestamp < CACHE_TTL) {
    return cachedAdditives;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(
      "https://static.openfoodfacts.org/data/taxonomies/additives.json",
      { headers: HEADERS, signal: controller.signal, next: { revalidate: 86400 } }
    );
    clearTimeout(timer);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    cachedAdditives = await response.json();
    cacheTimestamp = Date.now();
    return cachedAdditives;
  } catch (error) {
    clearTimeout(timer);
    console.error("Failed to fetch additives taxonomy:", error.message);
    return cachedAdditives; // return stale cache if available
  }
}

export async function resolveAdditives(additiveTags) {
  if (!additiveTags || additiveTags.length === 0) return [];

  const taxonomy = await fetchAdditivesTaxonomy();
  if (!taxonomy) return additiveTags.map((tag) => ({ tag, name: tag }));

  return additiveTags.map((tag) => {
    const info = taxonomy[tag];
    const name = info?.name?.en || tag;
    const displayName = tag.startsWith("en:e") || tag.startsWith("e")
      ? `E${tag.replace("en:", "").substring(1).toUpperCase()}`
      : tag.replace("en:", "");
    return { tag, name, displayName };
  });
}

export async function enrichProduct(product) {
  if (!product) return null;

  const enriched = { ...product };

  if (product.additives_tags?.length > 0) {
    enriched.resolved_additives = await resolveAdditives(product.additives_tags);
  }

  return enriched;
}
