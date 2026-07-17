"use client";
import React, { useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Button,
  IconButton,
  Divider,
  Card,
  CardContent,
} from "@mui/material";
import {
  ExpandMore as ExpandMoreIcon,
  ArrowBack as ArrowBackIcon,
  Warning as WarningIcon,
  CheckCircle as CheckIcon,
  Info as InfoIcon,
  Park as EcoIcon,
  LocalFireDepartment as FireIcon,
} from "@mui/icons-material";
import { Link } from "@mui/material";

const sectionStyle = {
  bgcolor: "white",
  borderRadius: 4,
  mt: 3,
  overflow: "hidden",
  boxShadow: "0 2px 16px rgba(0,0,0,0.04)",
};

const navPillStyle = (active) => ({
  px: 2.5,
  py: 1,
  borderRadius: 3,
  fontWeight: 600,
  fontSize: "0.85rem",
  cursor: "pointer",
  border: "none",
  bgcolor: active ? "primary.main" : "rgba(41,82,74,0.06)",
  color: active ? "white" : "text.secondary",
  transition: "all 0.2s ease",
  "&:hover": {
    bgcolor: active ? "primary.dark" : "rgba(41,82,74,0.12)",
  },
});

const NutriScore = ({ grade }) => {
  if (!grade) return null;
  return (
    <img
      src={`https://static.openfoodfacts.org/images/misc/nutriscore-${grade.toLowerCase()}.svg`}
      alt={`Nutri-Score ${grade.toUpperCase()}`}
      style={{ width: 90, height: "auto" }}
    />
  );
};

const NovaGroup = ({ group }) => {
  if (!group) return null;
  return (
    <img
      src={`https://static.openfoodfacts.org/images/misc/nova-group-${group}.svg`}
      alt={`NOVA Group ${group}`}
      style={{ width: 24, height: "auto" }}
    />
  );
};

const EcoScore = ({ grade }) => {
  if (!grade) return null;
  return (
    <img
      src={`https://static.openfoodfacts.org/images/misc/ecoscore/ecoscore-${grade.toLowerCase()}.svg`}
      alt={`Eco-Score ${grade.toUpperCase()}`}
      style={{ width: 48, height: "auto" }}
    />
  );
};

const scoreColor = (grade) => {
  const g = (grade || "").toUpperCase();
  const map = { A: "#1b8a2e", B: "#6abf4b", C: "#f5a623", D: "#e87d2f", E: "#dc3545" };
  return map[g] || "#666";
};

const nutrientLevelColor = (level) => {
  return { low: "#1b8a2e", moderate: "#f5a623", high: "#dc3545" }[level] || "#666";
};

const novaGroupInfo = {
  1: { title: "Unprocessed / Minimally Processed", desc: "Fresh fruits, vegetables, grains." },
  2: { title: "Processed Culinary Ingredients", desc: "Oils, fats, sugars, salt." },
  3: { title: "Processed Foods", desc: "Preserved with salt, sugar, or other substances." },
  4: { title: "Ultra-Processed", desc: "Industrial formulations with additives and preservatives." },
};

const nutrientAdvice = {
  fat: {
    warn: "High fat consumption can raise cholesterol and increase heart disease risk.",
    tip: "Choose products with lower fat content.",
  },
  "saturated-fat": {
    warn: "Saturated fats raise cholesterol and heart disease risk.",
    tip: "Choose products with lower saturated fat content.",
  },
  sugars: {
    warn: "High sugar consumption leads to weight gain and increases type 2 diabetes risk.",
    tip: "Limit sugary drinks and choose products with lower sugar.",
  },
  salt: {
    warn: "Excess salt raises blood pressure, increasing heart disease and stroke risk.",
    tip: "Choose products with lower salt content.",
  },
};

const ProductDisplay = ({ productData, onBack }) => {
  const router = useRouter();
  const [additives, setAdditives] = useState([]);
  const [activeSection, setActiveSection] = useState("product");
  const productRef = useRef(null);
  const nutritionRef = useRef(null);
  const healthRef = useRef(null);
  const envRef = useRef(null);

  const sections = [
    { id: "product", label: "Product", ref: productRef },
    { id: "nutrition", label: "Nutrition", ref: nutritionRef },
    { id: "health", label: "Health", ref: healthRef },
    { id: "environment", label: "Environment", ref: envRef },
  ];

  const scrollTo = (ref, id) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setActiveSection(id);
  };

  useEffect(() => {
    if (productData.resolved_additives) {
      setAdditives(productData.resolved_additives.map((a) => a.name));
      return;
    }
    if (!productData.additives_tags?.length) return;

    let cancelled = false;
    async function resolve() {
      if (window.__additivesCache) {
        if (!cancelled) formatAdditives(window.__additivesCache);
        return;
      }
      try {
        const res = await fetch("https://static.openfoodfacts.org/data/taxonomies/additives.json");
        const data = await res.json();
        window.__additivesCache = data;
        if (!cancelled) formatAdditives(data);
      } catch (e) {
        console.error("Failed to fetch additives:", e);
      }
    }
    function formatAdditives(taxonomy) {
      setAdditives(productData.additives_tags.map((tag) => taxonomy[tag]?.name?.en || tag));
    }
    resolve();
    return () => { cancelled = true; };
  }, [productData]);

  const name = productData.product_name_en || productData.product_name || "Unknown Product";
  const ingredients = productData.ingredients_text_en?.replace(/_/g, " ") || productData.ingredients_text || null;

  const NutrientBar = ({ nutrient, label }) => {
    if (!productData.nutrient_levels?.[nutrient]) return null;
    const level = productData.nutrient_levels[nutrient];
    const value = productData.nutriments?.[nutrient];
    const advice = nutrientAdvice[nutrient];
    return (
      <Card variant="outlined" sx={{ mb: 2, borderColor: "rgba(0,0,0,0.06)" }}>
        <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
            <Typography fontWeight={600} textTransform="capitalize">{label}</Typography>
            <Chip
              label={level}
              size="small"
              sx={{
                bgcolor: nutrientLevelColor(level),
                color: "white",
                fontWeight: 600,
                textTransform: "capitalize",
              }}
            />
          </Box>
          {value != null && (
            <Typography variant="body2" color="text.secondary" mb={1}>{value}g per 100g</Typography>
          )}
          {advice && (
            <Box sx={{ bgcolor: "rgba(41,82,74,0.04)", borderRadius: 2, p: 1.5, mt: 1 }}>
              <Typography variant="body2" color="text.secondary" fontSize="0.82rem">{advice.warn}</Typography>
              <Typography variant="body2" fontWeight={600} fontSize="0.82rem" mt={0.5}>Tip: {advice.tip}</Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <Box sx={{ bgcolor: "#e8f5e9", minHeight: "100vh" }}>
      {/* Sticky Nav */}
      <Box
        sx={{
          position: "sticky",
          top: 64,
          zIndex: 10,
          bgcolor: "rgba(232,245,233,0.92)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(0,0,0,0.06)",
          py: 1.5,
        }}
      >
        <Container maxWidth="md">
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, overflowX: "auto", pb: 0.5 }}>
              <IconButton onClick={() => router.back()} size="small">
                <ArrowBackIcon />
              </IconButton>
              <Button variant="text" size="small" onClick={() => router.push("/search")}>
                Search
              </Button>
              {sections.map((s) => (
                <Button
                  key={s.id}
                  onClick={() => scrollTo(s.ref, s.id)}
                  sx={navPillStyle(activeSection === s.id)}
                >
                  {s.label}
                </Button>
              ))}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="md" sx={{ py: 3, px: { xs: 2, sm: 3 } }}>
        {/* Product Info */}
        <Box ref={productRef} sx={{ scrollMarginTop: "120px" }}>
          <Card sx={sectionStyle}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 3 }}>
                <Box
                  sx={{
                    width: { sm: 220 },
                    height: { sm: 220 },
                    flexShrink: 0,
                    borderRadius: 3,
                    overflow: "hidden",
                    bgcolor: "rgba(0,0,0,0.02)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {productData.image_url ? (
                    <img
                      src={productData.image_url}
                      alt={name}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  ) : (
                    <Typography variant="h1" color="text.disabled">?</Typography>
                  )}
                </Box>

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="h5" fontWeight={800} gutterBottom>{name}</Typography>
                  {productData.brands && (
                    <Typography variant="body2" color="text.secondary" mb={1}>{productData.brands}</Typography>
                  )}

                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
                    {productData.nutriscore_grade && (
                      <Chip
                        size="small"
                        label={`Nutri-Score ${productData.nutriscore_grade.toUpperCase()}`}
                        sx={{ bgcolor: scoreColor(productData.nutriscore_grade), color: "white", fontWeight: 600 }}
                      />
                    )}
                    {productData.ecoscore_grade && (
                      <Chip
                        size="small"
                        label={`Eco-Score ${productData.ecoscore_grade.toUpperCase()}`}
                        sx={{ bgcolor: scoreColor(productData.ecoscore_grade), color: "white", fontWeight: 600 }}
                      />
                    )}
                    {productData.nova_group && (
                      <Chip
                        size="small"
                        label={`NOVA ${productData.nova_group}`}
                        sx={{ bgcolor: "primary.main", color: "white", fontWeight: 600 }}
                      />
                    )}
                  </Box>

                  <Box sx={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 12px", typography: "body2" }}>
                    {productData.code && <><strong>Barcode</strong><span>{productData.code}</span></>}
                    {productData.generic_name && <><strong>Name</strong><span>{productData.generic_name}</span></>}
                    {productData.quantity && <><strong>Quantity</strong><span>{productData.quantity}</span></>}
                    {productData.categories && <><strong>Categories</strong><span>{productData.categories}</span></>}
                    {productData.packaging && <><strong>Packaging</strong><span>{productData.packaging}</span></>}
                  </Box>

                  {ingredients && (
                    <Box mt={2}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">INGREDIENTS</Typography>
                      <Typography variant="body2" mt={0.5}>{ingredients}</Typography>
                    </Box>
                  )}

                  {productData.allergens_tags?.length > 0 && (
                    <Box mt={2}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">ALLERGENS</Typography>
                      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5, mt: 0.5 }}>
                        {productData.allergens_tags.map((a, i) => (
                          <Chip
                            key={i}
                            icon={<WarningIcon sx={{ fontSize: 14 }} />}
                            label={a.replace("en:", "")}
                            size="small"
                            color="warning"
                            variant="outlined"
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Nutrition */}
        <Box ref={nutritionRef} sx={{ ...sectionStyle, scrollMarginTop: "120px" }}>
          <Box sx={sectionStyle}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                <FireIcon sx={{ verticalAlign: "middle", mr: 1, color: "primary.main" }} />
                Nutritional Information
              </Typography>

              {productData.nutriscore_grade && (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3, p: 2, bgcolor: "rgba(0,0,0,0.02)", borderRadius: 2 }}>
                  <NutriScore grade={productData.nutriscore_grade} />
                  <Box>
                    <Typography fontWeight={600} color={scoreColor(productData.nutriscore_grade)}>
                      Nutri-Score {productData.nutriscore_grade.toUpperCase()}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {{ a: "Very good nutritional quality", b: "Good nutritional quality", c: "Average nutritional quality", d: "Poor nutritional quality", e: "Bad nutritional quality" }[productData.nutriscore_grade] || ""}
                    </Typography>
                  </Box>
                </Box>
              )}

              {productData.nutrient_levels && (
                <Box mb={3}>
                  <Typography variant="subtitle2" fontWeight={600} mb={1.5} color="text.secondary">NUTRIENT LEVELS (per 100g)</Typography>
                  <NutrientBar nutrient="fat" label="Fat" />
                  <NutrientBar nutrient="saturated-fat" label="Saturated Fat" />
                  <NutrientBar nutrient="sugars" label="Sugars" />
                  <NutrientBar nutrient="salt" label="Salt" />
                </Box>
              )}

              {productData.nutriments && (
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} mb={1} color="text.secondary">FULL NUTRITION TABLE</Typography>
                  <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: "rgba(41,82,74,0.04)" }}>
                          <TableCell sx={{ fontWeight: 600 }}>Nutrient</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 600 }}>per 100g</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {Object.keys(productData.nutriments)
                          .filter((k) => k.endsWith("_100g") && !k.includes("unit"))
                          .sort()
                          .map((key) => (
                            <TableRow key={key} sx={{ "&:last-child td": { border: 0 } }}>
                              <TableCell sx={{ textTransform: "capitalize" }}>
                                {key.replace("_100g", "").replace(/_/g, " ")}
                              </TableCell>
                              <TableCell align="right">
                                {productData.nutriments[key]}
                                {productData.nutriments[`${key}_unit`]
                                  ? ` ${productData.nutriments[`${key}_unit`]}`
                                  : ""}
                              </TableCell>
                            </TableRow>
                          ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Box>
              )}
            </CardContent>
          </Box>
        </Box>

        {/* Health */}
        <Box ref={healthRef} sx={{ scrollMarginTop: "120px" }}>
          <Box sx={sectionStyle}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                <CheckIcon sx={{ verticalAlign: "middle", mr: 1, color: "primary.main" }} />
                Health & Processing
              </Typography>

              {productData.nova_group && (
                <Card variant="outlined" sx={{ mb: 2, borderColor: "rgba(0,0,0,0.06)" }}>
                  <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1 }}>
                      <NovaGroup group={productData.nova_group} />
                      <Box>
                        <Typography fontWeight={600}>
                          NOVA {productData.nova_group}: {novaGroupInfo[productData.nova_group]?.title || "Unknown"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {novaGroupInfo[productData.nova_group]?.desc || ""}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              )}

              {additives.length > 0 && (
                <Box mb={2}>
                  <Typography variant="subtitle2" fontWeight={600} mb={1} color="text.secondary">ADDITIVES</Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {additives.map((a, i) => (
                      <Chip key={i} label={a} size="small" variant="outlined" color="warning" />
                    ))}
                  </Box>
                </Box>
              )}

              {productData.ingredients_analysis_tags?.length > 0 && (
                <Box>
                  <Typography variant="subtitle2" fontWeight={600} mb={1} color="text.secondary">INGREDIENT ANALYSIS</Typography>
                  <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.5 }}>
                    {productData.ingredients_analysis_tags.map((tag, i) => (
                      <Chip
                        key={i}
                        label={tag.replace("en:", "").replace(/-/g, " ")}
                        size="small"
                        sx={{
                          bgcolor: tag.includes("free") || tag.includes("vegan") || tag.includes("vegetarian")
                            ? "rgba(27,138,46,0.08)"
                            : "rgba(220,53,69,0.08)",
                          color: tag.includes("free") || tag.includes("vegan") || tag.includes("vegetarian")
                            ? "#1b8a2e"
                            : "#dc3545",
                          fontWeight: 500,
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Box>
        </Box>

        {/* Environment */}
        <Box ref={envRef} sx={{ scrollMarginTop: "120px", mb: 4 }}>
          <Box sx={sectionStyle}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              <Typography variant="h6" fontWeight={700} mb={2}>
                <EcoIcon sx={{ verticalAlign: "middle", mr: 1, color: "primary.main" }} />
                Environmental Impact
              </Typography>

              {productData.ecoscore_grade ? (
                <Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 2, bgcolor: "rgba(0,0,0,0.02)", borderRadius: 2 }}>
                  <EcoScore grade={productData.ecoscore_grade} />
                  <Box>
                    <Typography fontWeight={600} color={scoreColor(productData.ecoscore_grade)}>
                      Eco-Score {productData.ecoscore_grade.toUpperCase()}
                      {productData.ecoscore_score ? ` (${productData.ecoscore_score}/100)` : ""}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {{ a: "Very low environmental impact", b: "Low environmental impact", c: "Moderate environmental impact", d: "High environmental impact", e: "Very high environmental impact" }[productData.ecoscore_grade] || ""}
                    </Typography>
                  </Box>
                </Box>
              ) : (
                <Box sx={{ textAlign: "center", py: 3 }}>
                  <EcoIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                  <Typography color="text.secondary">Eco-Score not computed for this product</Typography>
                  <Link
                    href={`https://world.openfoodfacts.org/product/${productData.code}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ mt: 1, display: "inline-block" }}
                  >
                    Help contribute data on Open Food Facts
                  </Link>
                </Box>
              )}
            </CardContent>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default ProductDisplay;
