"use client";

import {
  Button,
  Box,
  Typography,
  Grid,
  TextField,
} from "@mui/material";
import { useState, FormEvent, ChangeEvent } from "react";

interface FormData {
  name: string;
  email: string;
  message: string;
}

export default function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    message: "",
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const googleFormURL =
      "https://docs.google.com/forms/u/0/d/e/1FAIpQLSebR-pTAfneWEqSpycv4oqJTUJSDRHQcPORXUbc5I1tAEbinA/formResponse";
    const formPayload = new FormData();

    formPayload.append("entry.87595873", formData.name);
    formPayload.append("entry.49423479", formData.email);
    formPayload.append("entry.121354589", formData.message);

    try {
      const response = await fetch(googleFormURL, {
        method: "POST",
        mode: "no-cors",
        body: formPayload,
      });

      if (response) {
        alert("Thank you for your message! We will get back to you soon.");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      alert("There was a problem submitting your form.");
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: "600px",
        margin: "0 auto",
        padding: 3,
        display: "flex",
        flexDirection: "column",
        gap: 2,
        backgroundColor: "background.paper",
        boxShadow: 3,
        borderRadius: 2,
        marginTop: "50px",
        bgcolor: "#c6ebc3",
      }}
    >
      <Typography variant="h4" component="h1" textAlign="center" gutterBottom>
        Contact Us
      </Typography>
      <Typography
        variant="body2"
        color="textSecondary"
        component="p"
        gutterBottom
        textAlign="center"
      >
        Fill out the form and our team will get back to you.
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            id="name"
            name="name"
            label="Name"
            variant="outlined"
            value={formData.name}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            id="email"
            name="email"
            label="Email"
            variant="outlined"
            type="email"
            value={formData.email}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <TextField
            fullWidth
            required
            id="message"
            name="message"
            label="Message"
            variant="outlined"
            multiline
            rows={4}
            value={formData.message}
            onChange={handleChange}
          />
        </Grid>

        <Grid item xs={12}>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            sx={{ padding: 2, fontSize: "16px" }}
          >
            Submit
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}
