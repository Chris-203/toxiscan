import { Box } from "@mui/material";
import type { Metadata } from "next";
import ContactForm from "./ContactForm";

export const metadata: Metadata = {
  title: "Contact | Toxiscan",
  description: "Get in touch with the Toxiscan team.",
};

export default function ContactPage() {
  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#9fdf9c", pb: 4 }}>
      <ContactForm />
    </Box>
  );
}
