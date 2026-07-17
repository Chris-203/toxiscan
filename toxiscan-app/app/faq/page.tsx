import { Box } from "@mui/material";
import type { Metadata } from "next";
import FaqAccordions from "./FaqAccordions";

export const metadata: Metadata = {
  title: "FAQ | Toxiscan",
  description:
    "Frequently asked questions about scanning food, Nutri-Score, and using Toxiscan.",
};

export default function FAQPage() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#9fdf9c" }}>
      <FaqAccordions />
    </Box>
  );
}
