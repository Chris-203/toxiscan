export type NutriGrade = "a" | "b" | "c" | "d" | "e";

export interface ResolvedAdditive {
  tag: string;
  name: string;
  displayName?: string;
}

export interface Product {
  _id?: string;
  code?: string;
  product_name?: string;
  product_name_en?: string;
  generic_name?: string;
  brands?: string;
  quantity?: string;
  categories?: string;
  packaging?: string;
  image_url?: string;
  image_front_small_url?: string;
  ingredients_text?: string;
  ingredients_text_en?: string;
  nutriscore_grade?: NutriGrade | string;
  ecoscore_grade?: NutriGrade | string;
  ecoscore_score?: number;
  nova_group?: number;
  additives_tags?: string[];
  resolved_additives?: ResolvedAdditive[];
  allergens_tags?: string[];
  ingredients_analysis_tags?: string[];
  nutrient_levels?: Record<string, string>;
  nutriments?: Record<string, number | string>;
  [key: string]: unknown;
}

export interface OpenFoodFactsResponse {
  status: number;
  product?: Product;
}
