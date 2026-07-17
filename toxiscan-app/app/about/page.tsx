import { Box, Typography } from "@mui/material";
import Image from "next/image";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | Toxiscan",
  description:
    "Meet the Toxiscan team and learn about our mission to help you understand what's in your food.",
};

export default function AboutUs() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        minHeight: "100vh",
        bgcolor: "#9fdf9c",
        padding: 4,
        paddingTop: 2,
        overflow: "hidden",
      }}
    >
      <Typography
        variant="h1"
        component="h1"
        gutterBottom
        sx={{ fontWeight: "bold" }}
      >
        About Us
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          width: "100%",
          maxWidth: "1200px",
          gap: 4,
          marginTop: 4,
        }}
      >
        <Box
          sx={{
            flex: 1,
            textAlign: "left",
            maxWidth: { xs: "100%", sm: "50%" },
          }}
        >
          <Typography variant="h4" sx={{ fontWeight: "bold", marginBottom: 2 }}>
            Welcome to our Toxiscan app!
          </Typography>
          <Typography variant="body1" sx={{ fontSize: "1.25rem", marginBottom: 2 }}>
            We are a team of three passionate and dedicated software engineering
            students united by our passion for technology and innovation. Our
            mission is to revolutionize food safety and chemical understanding
            through technology, so we created this Toxiscan app. Through this
            app, our goal is to develop cutting-edge solutions that address
            real-world challenges and make a meaningful impact.
          </Typography>
          <Typography variant="body1" sx={{ fontSize: "1.25rem" }}>
            The Toxiscan app is designed to empower users with crucial
            information about the chemicals in their food. By offering an
            intuitive and user-friendly platform, we aim to help people make
            informed decisions about their diet and health. Our app enables users
            to easily scan their food and understand the presence of potentially
            harmful chemicals, promoting a safer and more conscious approach to
            food consumption. Sign into Toxiscan today to start exploring the
            chemicals in your food and make smarter, healthier choices. Thank you
            for joining us on this journey toward safer and healthier living!
          </Typography>
        </Box>

        <Box
          sx={{
            flex: 1,
            textAlign: "center",
            maxWidth: { xs: "100%", sm: "50%" },
            marginLeft: { xs: 0, sm: "auto" },
            transform: { xs: "none", sm: "translateX(50px)" },
          }}
        >
          <Image
            src="/images/Toxiscanlogo.png"
            alt="About Us"
            width={600}
            height={400}
            style={{ width: "100%", height: "auto" }}
          />
        </Box>
      </Box>
    </Box>
  );
}
