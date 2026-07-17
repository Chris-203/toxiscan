"use client";

import { useRouter } from "next/navigation";
import { Box, Typography, Button, IconButton, keyframes } from "@mui/material";
import ProductDisplay from "../../components/ProductDisplay";
import {
  ArrowBack,
  SearchOff,
  QrCodeScanner,
} from "@mui/icons-material";
import type { Product } from "@/types/product";

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`;

const scanLine = keyframes`
  0% { top: 0; }
  50% { top: calc(100% - 4px); }
  100% { top: 0; }
`;

interface ProductPageClientProps {
  product: Product | null;
  barcode: string;
}

function NotFoundView({
  barcode,
  onBack,
  onScan,
}: {
  barcode: string;
  onBack: () => void;
  onScan: () => void;
}) {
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
        <Box
          component="span"
          sx={{ fontFamily: "monospace", fontWeight: 600, color: "text.primary" }}
        >
          {barcode}
        </Box>{" "}
        in our database.
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        textAlign="center"
        mb={4}
        maxWidth={400}
      >
        This product may not be registered yet. You can help by contributing on
        Open Food Facts.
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
        <Button variant="outlined" onClick={onBack} sx={{ px: 4 }}>
          Go Back
        </Button>
      </Box>
    </Box>
  );
}

export default function ProductPageClient({
  product,
  barcode,
}: ProductPageClientProps) {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <>
      <Box
        sx={{
          position: "fixed",
          top: 72,
          left: 0,
          right: 0,
          maxWidth: "md",
          mx: "auto",
          px: { xs: 2, sm: 3 },
          zIndex: 1100,
          pointerEvents: "none",
        }}
      >
        <IconButton
          onClick={goBack}
          sx={{
            pointerEvents: "auto",
            bgcolor: "rgba(255,255,255,0.9)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 2px 12px rgba(0,0,0,0.1)",
            border: "1px solid rgba(0,0,0,0.06)",
            "&:hover": {
              bgcolor: "white",
              boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
            },
          }}
        >
          <ArrowBack sx={{ color: "primary.main" }} />
        </IconButton>
      </Box>

      <Box sx={{ bgcolor: "#e8f5e9", minHeight: "100vh" }}>
        {!product ? (
          <Box sx={{ pt: "72px" }}>
            <NotFoundView
              barcode={barcode}
              onBack={goBack}
              onScan={() => router.push("/scanner")}
            />
          </Box>
        ) : (
          <Box sx={{ pt: "72px" }}>
            <ProductDisplay productData={product} onBack={goBack} />
          </Box>
        )}
      </Box>
    </>
  );
}
