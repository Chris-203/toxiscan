"use client";

import { Button } from "@mui/material";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { QrCodeScanner } from "@mui/icons-material";

export default function HomeCtas() {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const handleScanClick = () => {
    router.push(isSignedIn ? "/scanner" : "/sign-in");
  };

  return (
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
  );
}
