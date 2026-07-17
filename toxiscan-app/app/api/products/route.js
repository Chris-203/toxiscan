import { NextResponse } from "next/server";

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const baseUrl = "https://world.openfoodfacts.org/cgi/search.pl?action=process";

  const tagType = searchParams.get("tagtype_0") || "countries";
  const tagContains = searchParams.get("tag_contains_0") || "contains";
  const tag = searchParams.get("tag_0") || "";
  const sortBy = searchParams.get("sort_by") || "";
  const pageSize = searchParams.get("page_size") || "50";
  const category = searchParams.get("category") || "";
  const page = searchParams.get("page") || "1"; // Get the page number
  const searchTerm = searchParams.get("search") || ""; // Get the search term

  let url = `${baseUrl}&tagtype_0=${tagType}&tag_contains_0=${tagContains}&tag_0=${tag}&sort_by=${sortBy}&page_size=${pageSize}&page=${page}&json=true`;

  if (category) {
    url += `&tagtype_1=categories&tag_contains_1=contains&tag_1=${category}`;
  }

  if (searchTerm) {
    url += `&search_terms=${encodeURIComponent(searchTerm)}`;
  }

  try {
    let data;
    for (let attempt = 0; attempt <= 2; attempt++) {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "Toxiscan - Version 1.0 - Toxiscan.com",
        },
      });
      if (response.status === 503 && attempt < 2) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        continue;
      }
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.statusText}`);
      }
      data = await response.json();
      break;
    }

    // Check if the data structure is as expected
    if (!data.products || !Array.isArray(data.products)) {
      throw new Error("Invalid data format received from API");
    }

    const slim = data.products.map((p) => ({
      code: p.code,
      product_name: p.product_name,
      brands: p.brands,
      image_front_small_url: p.image_front_small_url,
      nutriscore_grade: p.nutriscore_grade,
    }));

    return NextResponse.json(slim);
  } catch (error) {
    console.error("API Error:", error.message);
    return NextResponse.json(
      { error: error.message }, 
      { status: 500 } // Ensure a valid HTTP status code is returned
    );
  }
}
