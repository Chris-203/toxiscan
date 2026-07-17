"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Skeleton,
  keyframes,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import CustomTheme from "../../components/Theme";
import CustomAppBar from "../../components/CustomAppBar";
import ProductDisplay from "../../components/ProductDisplay";
import {
  ArrowBack,
  SearchOff,
  QrCodeScanner,
  ErrorOutline,
} from "@mui/icons-material";
const pulse = keyframes`
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
`;
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;
const scanLine = keyframes`
  0% { top: 0; }
  50% { top: calc(100% - 4px); }
  100% { top: 0; }
`;
function LoadingSkeleton() {
  return (
    <Box
      sx={{
        maxWidth: 700,
        mx: "auto",
        px: { xs: 2, sm: 3 },
        pt: "72px",
        pb: 4,
        animation: `${fadeIn} 0.4s ease`,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 3 }}>
        <Skeleton variant="rounded" width={40} height={40} sx={{ borderRadius: 2 }} />
        <Skeleton variant="rounded" width={120} height={32} sx={{ borderRadius: 2 }} />
      </Box>
      <Box
        sx={{
          bgcolor: "white",
          borderRadius: 5,
          p: { xs: 2.5, sm: 4 },
          boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
        }}
      >
        <Box sx={{ display: "flex", gap: 3, flexDirection: { xs: "column", sm: "row" } }}>
          <Skeleton
            variant="rounded"
            width={200}
            height={200}
            sx={{ borderRadius: 3, flexShrink: 0, display: { xs: "none", sm: "block" } }}
          />
          <Box sx={{ flex: 1 }}>
            <Skeleton variant="rounded" width="70%" height={32} sx={{ mb: 1, borderRadius: 1 }} />
            <Skeleton variant="rounded" width="40%" height={20} sx={{ mb: 2, borderRadius: 1 }} />
            <Box sx={{ display: "flex", gap: 1, mb: 2 }}>
              <Skeleton variant="rounded" width={90} height={28} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rounded" width={90} height={28} sx={{ borderRadius: 2 }} />
              <Skeleton variant="rounded" width={70} height={28} sx={{ borderRadius: 2 }} />
            </Box>
            <Skeleton variant="rounded" width="100%" height={16} sx={{ mb: 0.8, borderRadius: 1 }} />
            <Skeleton variant="rounded" width="90%" height={16} sx={{ mb: 0.8, borderRadius: 1 }} />
            <Skeleton variant="rounded" width="60%" height={16} sx={{ borderRadius: 1 }} />
          </Box>
        </Box>
      </Box>
      <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
            color: "text.secondary",
          }}
        >
          <Box
            sx={{
              width: 24,
              height: 24,
              borderRadius: "50%",
              border: "3px solid",
              borderColor: "primary.main",
              borderTopColor: "transparent",
              animation: "spin 0.8s linear infinite",
              "@keyframes spin": {
                to: { transform: "rotate(360deg)" },
              },
            }}
          />
          <Typography variant="body2" fontWeight={500}>
            Fetching product data...
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}
function NotFoundView({ barcode, onBack, onScan }) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "70vh",
        px: 2,
        animation: `${fadeIn} 0.5s ease`,
      }}
    >
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          bgcolor: "rgba(41,82,74,0.06)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 3,
        }}
      >
        <Box
          sx={{
            width: 80,
            height: 80,
            borderRadius: 3,
            border: "2px dashed rgba(41,82,74,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <SearchOff sx={{ fontSize: 36, color: "text.disabled" }} />
          <Box
            sx={{
              position: "absolute",
              left: 0,
              right: 0,
              height: 3,
              bgcolor: "primary.main",
              opacity: 0.4,
              animation: `${scanLine} 2s ease-in-out infinite`,
            }}
          />
        </Box>
      </Box>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        Product Not Found
      </Typography>
      <Typography color="text.secondary" textAlign="center" mb={1} maxWidth={400}>
        We couldn&apos;t find a product with barcode{" "}
        <Box component="span" sx={{ fontFamily: "monospace", fontWeight: 600, color: "text.primary" }}>
          {barcode}
        </Box>
        {" "}in our database.
      </Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center" mb={4} maxWidth={400}>
        This product may not be registered yet. You can help by contributing on Open Food Facts.
      </Typography>
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", justifyContent: "center" }}>
        <Button
          variant="contained"
          startIcon={<QrCodeScanner />}
          onClick={onScan}
          sx={{ px: 4 }}
        >
          Scan Again
        </Button>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={onBack}
          sx={{ px: 4 }}
        >
          Go Back
        </Button>
      </Box>
    </Box>
  );
}
export default function ProductPage() {
  const params = useParams();
  const router = useRouter();
  const barcode = params.barcode;
  const [productData, setProductData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!barcode) return;
    let cancelled = false;
    async function fetchProduct() {
      setLoading(true);
      setNotFound(false);
      try {
        const res = await fetch(`/api/fetchProduct?barcode=${barcode}`);
        const data = await res.json();
        if (!cancelled) {
          if (data && !data.error) {
            setProductData(data);
          } else {
            setNotFound(true);
          }
        }
      } catch {
        if (!cancelled) setNotFound(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchProduct();
    return () => { cancelled = true; };
  }, [barcode]);

  return (
    <ThemeProvider theme={CustomTheme}>
      <CustomAppBar />
      <Box sx={{ minHeight: "100vh", bgcolor: "#e8f5e9", pb: 4 }}>
        <Box sx={{ maxWidth: 700, mx: "auto", px: { xs: 2, sm: 3 }, pt: "72px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <IconButton onClick={() => router.back()} size="small">
              <ArrowBack />
            </IconButton>
            <Button variant="text" size="small" onClick={() => router.push("/search")}>
              Search
            </Button>
          </Box>
        </Box>

        {loading && <LoadingSkeleton />}

        {!loading && notFound && (
          <NotFoundView
            barcode={barcode}
            onBack={() => router.back()}
            onScan={() => router.push("/scanner")}
          />
        )}

        {!loading && !notFound && productData && (
          <ProductDisplay productData={productData} />
        )}
      </Box>
    </ThemeProvider>
  );
}
