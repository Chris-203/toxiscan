"use client";

import { Box, Typography } from "@mui/material";
import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#e8f5e9",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
      }}
    >
      <Typography
        variant="h4"
        fontWeight={800}
        gutterBottom
        sx={{ color: "#29524a", mb: 3 }}
      >
        Create Account
      </Typography>
      <SignUp />
    </Box>
  );
}
