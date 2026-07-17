"use client";

import {
  Box,
  Typography,
  TextField,
  IconButton,
  Select,
  MenuItem,
  Button,
  InputAdornment,
  Card,
  CardContent,
  Skeleton,
  LinearProgress,
  SelectChangeEvent,
} from "@mui/material";
import {
  Search as SearchIcon,
  ArrowUpward as ArrowUpwardIcon,
  QrCodeScanner,
  NoFood as NoFoodIcon,
  ErrorOutline,
} from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback, useRef, ChangeEvent, KeyboardEvent } from "react";
import debounce from "lodash/debounce";
import { useAuth } from "@clerk/nextjs";
import type { Product } from "@/types/product";

const MIN_SEARCH_CHARS = 3;

interface SearchProduct extends Product {
  image_front_small_url?: string;
}

export default function SearchPage() {
  const router = useRouter();
  const [products, setProducts] = useState<SearchProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [country, setCountry] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [showScrollUp, setShowScrollUp] = useState(false);
  const { isSignedIn } = useAuth();
  const abortRef = useRef<AbortController | null>(null);
  const prevLenRef = useRef(0);
  const trimmedSearch = searchTerm.trim();

  const doFetch = useCallback(
    async (
      search: string,
      countryVal: string,
      sortByVal: string,
      categoryVal: string,
      pageVal: number
    ) => {
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page_size: "50",
          page: (pageVal || 1).toString(),
          search: (search || "").trim(),
          country: countryVal || "",
          sort_by: sortByVal || "",
          category: categoryVal || "",
        });
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            (data as { error?: string }).error || "Failed to load products"
          );
        }
        setProducts(Array.isArray(data) ? (data as SearchProduct[]) : []);
        setError(null);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
          setProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    []
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps -- debounce factory intentionally tied to doFetch
  const debouncedFetch = useCallback(
    debounce(
      (
        search: string,
        countryVal: string,
        sortByVal: string,
        categoryVal: string,
        pageVal: number
      ) => {
        doFetch(search, countryVal, sortByVal, categoryVal, pageVal);
      },
      500
    ),
    [doFetch]
  );

  useEffect(() => {
    const prevLen = prevLenRef.current;
    const curLen = trimmedSearch.length;
    const isIncreasing = curLen > prevLen;
    const isDecreasing = curLen < prevLen;
    const hasCategory = category.trim();
    prevLenRef.current = curLen;
    if (isDecreasing) {
      return;
    }
    if (curLen === 0 && !hasCategory) {
      debouncedFetch("", country, sortBy, "", page);
      return;
    }
    if (isIncreasing && curLen < MIN_SEARCH_CHARS && !hasCategory) {
      return;
    }
    debouncedFetch(trimmedSearch, country, sortBy, category, page);
    return () => abortRef.current?.abort();
  }, [trimmedSearch, country, sortBy, category, page, debouncedFetch]);

  useEffect(() => {
    const onScroll = () => setShowScrollUp(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleScanClick = () => {
    router.push(isSignedIn ? "/scanner" : "/sign-in");
  };

  const handleFilterChange =
    (setter: (value: string) => void) => (e: SelectChangeEvent<string>) => {
      setter(e.target.value);
      setPage(1);
    };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#e8f5e9", pb: 6 }}>
      <Box sx={{ pt: 4, pb: 3, px: { xs: 2, sm: 4 }, maxWidth: 900, mx: "auto" }}>
        <TextField
          fullWidth
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
          onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") {
              debouncedFetch.cancel();
              doFetch(trimmedSearch, country, sortBy, category, page);
            }
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 4,
              bgcolor: "white",
              fontSize: "1.05rem",
              boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
              "& fieldset": { borderColor: "rgba(0,0,0,0.06)" },
              "&:hover fieldset": { borderColor: "primary.main" },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
        {trimmedSearch.length > 0 && trimmedSearch.length < MIN_SEARCH_CHARS && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ ml: 2, mt: 0.5, display: "block" }}
          >
            Keep typing to search (or press Enter)
          </Typography>
        )}

        <Box
          sx={{
            display: "flex",
            gap: 2,
            mt: 2,
            flexWrap: "wrap",
            alignItems: "center",
          }}
        >
          <Button
            variant="outlined"
            startIcon={<QrCodeScanner />}
            onClick={handleScanClick}
            sx={{ borderRadius: 3, textTransform: "none" }}
          >
            Scan Barcode
          </Button>
          <Select
            value={country}
            onChange={handleFilterChange(setCountry)}
            displayEmpty
            size="small"
            sx={{ minWidth: 140, bgcolor: "white", borderRadius: 2 }}
          >
            <MenuItem value="">All Countries</MenuItem>
            <MenuItem value="united-states">United States</MenuItem>
            <MenuItem value="france">France</MenuItem>
            <MenuItem value="germany">Germany</MenuItem>
            <MenuItem value="united-kingdom">United Kingdom</MenuItem>
            <MenuItem value="canada">Canada</MenuItem>
            <MenuItem value="australia">Australia</MenuItem>
          </Select>
          <Select
            value={category}
            onChange={handleFilterChange(setCategory)}
            displayEmpty
            size="small"
            sx={{ minWidth: 140, bgcolor: "white", borderRadius: 2 }}
          >
            <MenuItem value="">All Categories</MenuItem>
            <MenuItem value="beverages">Beverages</MenuItem>
            <MenuItem value="dairies">Dairies</MenuItem>
            <MenuItem value="snacks">Snacks</MenuItem>
            <MenuItem value="breakfasts">Breakfasts</MenuItem>
            <MenuItem value="cereals">Cereals</MenuItem>
            <MenuItem value="desserts">Desserts</MenuItem>
            <MenuItem value="meats">Meats</MenuItem>
            <MenuItem value="fishes">Fishes</MenuItem>
          </Select>
          <Select
            value={sortBy}
            onChange={handleFilterChange(setSortBy)}
            displayEmpty
            size="small"
            sx={{ minWidth: 140, bgcolor: "white", borderRadius: 2 }}
          >
            <MenuItem value="">Sort By</MenuItem>
            <MenuItem value="nutriscore">Nutri-Score</MenuItem>
            <MenuItem value="ecoscore">Eco-Score</MenuItem>
            <MenuItem value="nova">NOVA Group</MenuItem>
            <MenuItem value="popularity">Popularity</MenuItem>
          </Select>
        </Box>
      </Box>

      {loading && (
        <Box sx={{ px: { xs: 2, sm: 4 }, maxWidth: 900, mx: "auto" }}>
          <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 2,
            }}
          >
            {[...Array(6)].map((_, i) => (
              <Card key={i} sx={{ borderRadius: 3 }}>
                <Skeleton variant="rectangular" height={140} />
                <CardContent>
                  <Skeleton variant="text" width="80%" />
                  <Skeleton variant="text" width="60%" />
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      {error && !loading && (
        <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
          <ErrorOutline sx={{ fontSize: 64, color: "error.main", mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            {error}
          </Typography>
          <Button
            variant="contained"
            onClick={() =>
              doFetch(trimmedSearch, country, sortBy, category, page)
            }
          >
            Retry
          </Button>
        </Box>
      )}

      {!loading &&
        !error &&
        products.length === 0 &&
        trimmedSearch.length >= MIN_SEARCH_CHARS && (
          <Box sx={{ textAlign: "center", py: 8, px: 2 }}>
            <NoFoodIcon sx={{ fontSize: 64, color: "text.disabled", mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No products found
            </Typography>
            <Typography color="text.secondary">
              Try a different search term or adjust your filters.
            </Typography>
          </Box>
        )}

      {!loading && products.length > 0 && (
        <Box sx={{ px: { xs: 2, sm: 4 }, maxWidth: 900, mx: "auto" }}>
          <Typography variant="body2" color="text.secondary" mb={2}>
            Showing {products.length} product{products.length !== 1 ? "s" : ""}
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
              },
              gap: 2,
            }}
          >
            {products.map((product, index) => (
              <Card
                key={product._id || product.code || index}
                onClick={() =>
                  product.code && router.push(`/product/${product.code}`)
                }
                sx={{
                  borderRadius: 3,
                  cursor: product.code ? "pointer" : "default",
                  transition: "all 0.2s",
                  "&:hover": product.code
                    ? {
                        transform: "translateY(-4px)",
                        boxShadow: "0 8px 32px rgba(41,82,74,0.15)",
                      }
                    : {},
                }}
              >
                {product.image_front_small_url && (
                  <Box
                    component="img"
                    src={product.image_front_small_url}
                    alt={product.product_name || "Product"}
                    sx={{
                      width: "100%",
                      height: 140,
                      objectFit: "contain",
                      bgcolor: "#f9f9f9",
                      p: 1,
                    }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                )}
                <CardContent sx={{ p: 2 }}>
                  <Typography variant="subtitle1" fontWeight={700} noWrap>
                    {product.product_name || "Unknown Product"}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" noWrap>
                    {product.brands || "Unknown brand"}
                  </Typography>
                  {product.nutriscore_grade && (
                    <Box
                      sx={{
                        mt: 1,
                        display: "inline-block",
                        px: 1.5,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: "primary.main",
                        color: "white",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                        textTransform: "uppercase",
                      }}
                    >
                      Nutri-Score {String(product.nutriscore_grade).toUpperCase()}
                    </Box>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      {showScrollUp && (
        <IconButton
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          sx={{
            position: "fixed",
            bottom: 24,
            right: 24,
            bgcolor: "primary.main",
            color: "white",
            "&:hover": { bgcolor: "primary.dark" },
            boxShadow: "0 4px 16px rgba(41,82,74,0.3)",
          }}
        >
          <ArrowUpwardIcon />
        </IconButton>
      )}
    </Box>
  );
}
