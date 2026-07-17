"use client";
import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  IconButton,
  Card,
  CardContent,
  keyframes,
} from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import { BarcodeDetector } from "barcode-detector";
import CustomTheme from "../components/Theme";
import CustomAppBar from "../components/CustomAppBar";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import {
  QrCodeScanner,
  Stop,
  FlashOff,
  FlashOn,
  CameraAlt,
  ErrorOutline,
  RestartAlt,
  GridView,
} from "@mui/icons-material";
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(16px); }
  to { opacity: 1; transform: translateY(0); }
`;
const scanLine = keyframes`
  0% { top: 8%; }
  50% { top: 88%; }
  100% { top: 8%; }
`;
const pulse = keyframes`
  0%, 100% { transform: scale(1); opacity: 0.6; }
  50% { transform: scale(1.08); opacity: 1; }
`;
const cornerPulse = keyframes`
  0%, 100% { opacity: 0.8; }
  50% { opacity: 1; }
`;
function ScannerOverlay({ scanning }) {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      {/* Darkened edges */}
      <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.3)" }} />
      {/* Clear center viewport */}
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "72%",
          height: "50%",
          bgcolor: "transparent",
          boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
          borderRadius: 3,
        }}
      />
      {/* Corner brackets */}
      {[
        { top: "calc(50% - 25% - 12px)", left: "calc(50% - 36% - 12px)" },
        { top: "calc(50% - 25% - 12px)", right: "calc(50% - 36% - 12px)" },
        { bottom: "calc(50% - 25% - 12px)", left: "calc(50% - 36% - 12px)" },
        { bottom: "calc(50% - 25% - 12px)", right: "calc(50% - 36% - 12px)" },
      ].map((pos, i) => (
        <Box
          key={i}
          sx={{
            position: "absolute",
            width: 28,
            height: 28,
            borderColor: "white",
            borderStyle: "solid",
            borderWidth: 0,
            ...(i === 0 && { borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 6 }),
            ...(i === 1 && { borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 6 }),
            ...(i === 2 && { borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 6 }),
            ...(i === 3 && { borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 6 }),
            animation: `${cornerPulse} 1.5s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
            ...pos,
          }}
        />
      ))}
      {/* Scanning line */}
      {scanning && (
        <Box
          sx={{
            position: "absolute",
            left: "calc(50% - 36%)",
            width: "72%",
            height: 3,
            borderRadius: 2,
            background: "linear-gradient(90deg, transparent, #29524a, #9fdf9c, #29524a, transparent)",
            animation: `${scanLine} 2s ease-in-out infinite`,
            boxShadow: "0 0 16px rgba(41,82,74,0.6), 0 0 4px rgba(159,223,156,0.8)",
          }}
        />
      )}
      {/* Status badge */}
      <Box
        sx={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          bgcolor: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(12px)",
          color: "white",
          px: 3,
          py: 1.5,
          borderRadius: 4,
          border: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            bgcolor: scanning ? "#9fdf9c" : "#ffc107",
            animation: scanning ? `${pulse} 1.2s ease-in-out infinite` : "none",
          }}
        />
        <Typography variant="body2" fontWeight={600}>
          {scanning ? "Scanning for barcodes..." : "Initializing camera..."}
        </Typography>
      </Box>
    </Box>
  );
}
function OfflinePlaceholder({ onStart }) {
  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 460,
        aspectRatio: "4/3",
        borderRadius: 5,
        bgcolor: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "2px dashed rgba(41,82,74,0.12)",
        position: "relative",
        overflow: "hidden",
        animation: `${fadeIn} 0.5s ease`,
      }}
    >
      {/* Decorative background circles */}
      <Box
        sx={{
          position: "absolute",
          width: 300,
          height: 300,
          borderRadius: "50%",
          bgcolor: "rgba(41,82,74,0.03)",
          top: -100,
          right: -100,
        }}
      />
      <Box
        sx={{
          position: "absolute",
          width: 200,
          height: 200,
          borderRadius: "50%",
          bgcolor: "rgba(41,82,74,0.03)",
          bottom: -80,
          left: -80,
        }}
      />
      <CameraAlt sx={{ fontSize: 56, color: "rgba(41,82,74,0.2)", mb: 2 }} />
      <Typography variant="h6" fontWeight={700} color="text.primary" mb={0.5}>
        Ready to Scan
      </Typography>
      <Typography variant="body2" color="text.secondary" textAlign="center" mb={3} px={2}>
        Point your camera at a product barcode to view health data
      </Typography>
      <Button
        variant="contained"
        color="primary"
        size="large"
        startIcon={<QrCodeScanner />}
        onClick={onStart}
        sx={{
          px: 5,
          py: 1.5,
          borderRadius: 4,
          fontWeight: 700,
          fontSize: "1rem",
        }}
      >
        Start Camera
      </Button>
    </Box>
  );
}
function ErrorCard({ message, onRetry }) {
  return (
    <Card
      sx={{
        width: "100%",
        maxWidth: 460,
        animation: `${fadeIn} 0.4s ease`,
        border: "1px solid rgba(220,53,69,0.15)",
      }}
    >
      <CardContent sx={{ textAlign: "center", py: 4, px: 3 }}>
        <Box
          sx={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            bgcolor: "rgba(220,53,69,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            mx: "auto",
            mb: 2,
          }}
        >
          <ErrorOutline sx={{ fontSize: 30, color: "#dc3545" }} />
        </Box>
        <Typography variant="h6" fontWeight={700} mb={1}>
          Something went wrong
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          {message}
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<RestartAlt />}
          onClick={onRetry}
          sx={{ px: 4, py: 1.2, borderRadius: 3, fontWeight: 600 }}
        >
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}
function BarcodeScanner() {
  const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState(null);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef(null);
  const scanningRef = useRef(false);
  const mountedRef = useRef(true);
  const router = useRouter();
  const { user } = useUser();

  const stopCamera = useCallback(() => {
    scanningRef.current = false;
    setScanning(false);
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!cameraActive) return;
    mountedRef.current = true;

    let detector;
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        if (!mountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        detector = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "qr_code"] });
        scanningRef.current = true;
        setScanning(true);

        const loop = async () => {
          if (!scanningRef.current || !mountedRef.current) return;
          try {
            if (videoRef.current?.readyState === 4 && detector) {
              const barcodes = await detector.detect(videoRef.current);
              if (barcodes.length > 0) {
                const code = barcodes[0].rawValue;
                scanningRef.current = false;
                setScanning(false);
                stopCamera();
                router.push(`/product/${code}`);
                return;
              }
            }
          } catch (detectionErr) {
            // detection frame error, continue
          }
          if (scanningRef.current && mountedRef.current) {
            requestAnimationFrame(loop);
          }
        };
        loop();
      } catch (err) {
        if (mountedRef.current) {
          if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
            setError("Camera access was denied. Please allow camera access in your browser settings.");
          } else if (err.name === "NotFoundError") {
            setError("No camera found on this device.");
          } else {
            setError("Could not start the camera. Please try again.");
          }
          setCameraActive(false);
        }
      }
    };
    startCamera();
    return () => {
      scanningRef.current = false;
      mountedRef.current = false;
      setScanning(false);
      const video = videoRef.current;
      if (video?.srcObject) {
        video.srcObject.getTracks().forEach((t) => t.stop());
        video.srcObject = null;
      }
    };
  }, [cameraActive, router, stopCamera]);

  const handleStart = () => {
    setError(null);
    setCameraActive(true);
  };
  const handleStop = () => {
    stopCamera();
    setCameraActive(false);
  };

  return (
    <ThemeProvider theme={CustomTheme}>
      <CustomAppBar />
      <Box
        sx={{
          minHeight: "100vh",
          bgcolor: "#e8f5e9",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pt: "84px",
          px: 2,
        }}
      >
        {/* Header */}
        <Box sx={{ textAlign: "center", mb: 3, animation: `${fadeIn} 0.4s ease` }}>
          <Typography variant="h5" fontWeight={800}>
            Barcode Scanner
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            {cameraActive ? "Align barcode within the frame" : "Scan products to view health data"}
          </Typography>
        </Box>
        {/* Camera viewport */}
        {cameraActive && (
          <Box
            sx={{
              width: "100%",
              maxWidth: 460,
              aspectRatio: "4/3",
              borderRadius: 5,
              overflow: "hidden",
              bgcolor: "#0a0a0a",
              position: "relative",
              animation: `${fadeIn} 0.3s ease`,
              boxShadow: "0 8px 40px rgba(0,0,0,0.2)",
            }}
          >
            <video
              ref={videoRef}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
            <ScannerOverlay scanning={scanning} />
          </Box>
        )}
        {/* Offline placeholder */}
        {!cameraActive && !error && (
          <OfflinePlaceholder onStart={handleStart} />
        )}
        {/* Controls */}
        <Box sx={{ display: "flex", gap: 2, my: 3 }}>
          {cameraActive && (
            <Button
              variant="contained"
              color="error"
              size="large"
              startIcon={<Stop />}
              onClick={handleStop}
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: 4,
                fontWeight: 700,
                fontSize: "1rem",
              }}
            >
              Stop Scanning
            </Button>
          )}
          {!cameraActive && error && (
            <Button
              variant="contained"
              size="large"
              startIcon={<RestartAlt />}
              onClick={handleStart}
              sx={{
                px: 5,
                py: 1.5,
                borderRadius: 4,
                fontWeight: 700,
                fontSize: "1rem",
              }}
            >
              Try Again
            </Button>
          )}
        </Box>
        {/* Error */}
        {error && (
          <ErrorCard message={error} onRetry={handleStart} />
        )}
        {/* Manual entry hint */}
        {!cameraActive && !error && (
          <Box sx={{ mt: 1, animation: `${fadeIn} 0.6s ease` }}>
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
              sx={{ cursor: "pointer", "&:hover": { color: "primary.main" } }}
              onClick={() => {
                const code = prompt("Enter a barcode number manually:");
                if (code && code.trim()) {
                  router.push(`/product/${code.trim()}`);
                }
              }}
            >
              Or enter barcode manually
            </Typography>
          </Box>
        )}
      </Box>
    </ThemeProvider>
  );
}
export default BarcodeScanner;
