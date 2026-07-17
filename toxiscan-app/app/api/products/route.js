import { NextResponse } from "next/server";

const SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl";
const HEADERS = {
  "User-Agent": "TxiScan/1.0 (https://github.com/Chris-203/toxiscan)",
};
const TIMEOUT_MS = 10000;

async function fetchWithRetry(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        headers: HEADERS,
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (response.status === 503 && i < retries) {
        await new Promise((r) => setTimeout(r, 2000 * (i + 1)));
        continue;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timer);
      if (i === retries) throw error;
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
    }
  }
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);

  const country = searchParams.get("country") || "";
  const sortBy = searchParams.get("sort_by") || "";
  const pageSize = searchParams.get("page_size") || "50";
  const category = searchParams.get("category") || "";
  const page = searchParams.get("page") || "1";
  const searchTerm = (searchParams.get("search") || "").trim();

  const params = new URLSearchParams();
  params.set("search_simple", "1");
  params.set("action", "process");
  params.set("json", "1");
  params.set("page_size", pageSize);
  params.set("page", page);

  if (searchTerm) {
    params.set("search_terms", searchTerm);
  } else if (sortBy) {
    params.set("sort_by", sortBy);
  } else {
    params.set("sort_by", "popularity");
  }

  if (category && category.trim()) {
    params.set("categories_tags", `en:${category}`);
  }

  if (country && country.trim()) {
    params.set("countries_tags", `en:${country}`);
  }

  try {
    const data = await fetchWithRetry(`${SEARCH_URL}?${params.toString()}`);

    if (!data.products || !Array.isArray(data.products)) {
      return NextResponse.json([], { status: 200 });
    }

    return NextResponse.json(data.products);
  } catch (error) {
    console.error("Open Food Facts API Error:", error.message);
    return NextResponse.json(
      { error: "Search is temporarily unavailable. Please try again in a moment." },
      { status: 502 }
    );
  }
}
