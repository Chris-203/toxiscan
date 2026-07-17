"use client";
import {
  Button,
  Box,
  Typography,
  ThemeProvider,
  useTheme,
  Toolbar,
  IconButton,
  Card,
  CardContent,
} from "@mui/material";
import { useRouter } from "next/navigation";
import CustomTheme from "./components/Theme";
import CustomAppBar from "./components/CustomAppBar";
import { useAuth } from "@clerk/nextjs";
import { FaYoutube, FaInstagram, FaTiktok } from "react-icons/fa";
import { QrCodeScanner, Search, HealthAndSafety, Park } from "@mui/icons-material";
export default function Home() {
  const theme = useTheme();
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const handleScanClick = () => {
    router.push(isSignedIn ? "/scanner" : "/sign-in");
  };
  const features = [
    { icon: <QrCodeScanner sx={{ fontSize: 40 }} />, title: "Scan", desc: "Point your camera at any barcode to instantly identify ingredients and health scores." },
    { icon: <Search sx={{ fontSize: 40 }} />, title: "Search", desc: "Browse thousands of products by category, country, or nutritional score." },
    { icon: <HealthAndSafety sx={{ fontSize: 40 }} />, title: "Know", desc: "Understand Nutri-Score, additives, allergens, and what's really in your food." },
    { icon: <Park sx={{ fontSize: 40 }} />, title: "Eco", desc: "See the environmental impact of products with Eco-Score ratings." },
  ];
  return (
    <ThemeProvider theme={CustomTheme}>
      <CustomAppBar />
      <Toolbar />
      {/* Hero */}
      <Box
        sx={{
          minHeight: "100vh",
          backgroundImage: "url('/images/gradient2.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          px: 2,
          position: "relative",
          "&::after": {
            content: '""',
            position: "absolute",
            inset: 0,
            bgcolor: "rgba(255,255,255,0.6)",
            backdropFilter: "blur(2px)",
          },
        }}
      >
        <Box sx={{ position: "relative", zIndex: 1, maxWidth: 700 }}>
          <Typography
            variant="h1"
            component="h1"
            gutterBottom
            sx={{
              fontSize: { xs: "3rem", md: "4.5rem" },
              fontWeight: 900,
              color: "primary.main",
              lineHeight: 1.1,
            }}
          >
            Toxiscan
          </Typography>
          <Typography
            variant="h5"
            gutterBottom
            sx={{ color: "text.secondary", fontWeight: 500, mb: 4 }}
          >
            Your ultimate guide to healthy and eco-friendly living
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={handleScanClick}
            startIcon={<QrCodeScanner />}
            sx={{
              px: 6,
              py: 2,
              fontSize: "1.15rem",
              borderRadius: 4,
              fontWeight: 700,
              boxShadow: "0 8px 32px rgba(41,82,74,0.3)",
              "&:hover": {
                boxShadow: "0 12px 40px rgba(41,82,74,0.4)",
                transform: "translateY(-2px)",
              },
            }}
          >
            Start Scanning
          </Button>
          <Typography variant="h4" fontWeight={800} color="primary" mt={6} sx={{ letterSpacing: "-0.02em" }}>
            Scan. Search. Know.
          </Typography>
        </Box>
      </Box>
      {/* Features */}
      <Box sx={{ py: 8, px: { xs: 2, sm: 4 }, maxWidth: 1000, mx: "auto" }}>
        <Typography variant="h4" fontWeight={800} textAlign="center" mb={6} color="primary">
          How it works
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            gap: 3,
          }}
        >
          {features.map((f) => (
            <Card
              key={f.title}
              sx={{
                textAlign: "center",
                py: 3,
                px: 2,
                bgcolor: "white",
                border: "1px solid rgba(41,82,74,0.06)",
                "&:hover": {
                  borderColor: "primary.main",
                  boxShadow: "0 8px 32px rgba(41,82,74,0.1)",
                },
              }}
            >
              <Box sx={{ color: "primary.main", mb: 2 }}>{f.icon}</Box>
              <Typography variant="h6" fontWeight={700} mb={1}>{f.title}</Typography>
              <Typography variant="body2" color="text.secondary">{f.desc}</Typography>
            </Card>
          ))}
        </Box>
      </Box>
      {/* Footer */}
      <Box
        component="footer"
        sx={{
          bgcolor: "primary.main",
          color: "white",
          py: 4,
          px: 3,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
        }}
      >
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          © 2024 Toxiscan. All rights reserved.
        </Typography>
        <Box sx={{ display: "flex", gap: 1 }}>
          <IconButton href="https://www.youtube.com/@Toxiscan" target="_blank" sx={{ color: "white" }}>
            <FaYoutube size={20} />
          </IconButton>
          <IconButton href="https://www.instagram.com/toxiscan4" target="_blank" sx={{ color: "white" }}>
            <FaInstagram size={20} />
          </IconButton>
          <IconButton href="https://www.tiktok.com/@toxiscan4" target="_blank" sx={{ color: "white" }}>
            <FaTiktok size={20} />
          </IconButton>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
