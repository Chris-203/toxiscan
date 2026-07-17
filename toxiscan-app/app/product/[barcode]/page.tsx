import type { Metadata } from "next";
import { fetchProductData } from "@/app/api/fetchProduct/fetchProductData";
import { enrichProduct } from "@/app/api/lib/additives";
import ProductPageClient from "./ProductPageClient";

interface ProductPageProps {
  params: { barcode: string };
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await fetchProductData(params.barcode);

  if (!product) {
    return { title: "Product Not Found | Toxiscan" };
  }

  const name =
    product.product_name_en || product.product_name || "Product";
  return { title: `${name} | Toxiscan` };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await fetchProductData(params.barcode);
  const enriched = product ? await enrichProduct(product) : null;

  return (
    <ProductPageClient product={enriched} barcode={params.barcode} />
  );
}
