"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  keyframes,
} from "@mui/material";
import { BarcodeDetector } from "barcode-detector";
import { useRouter } from "next/navigation";
import {
  QrCodeScanner,
  Stop,
  CameraAlt,
  ErrorOutline,
  RestartAlt,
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

function ScannerOverlay({ scanning }: { scanning: boolean }) {
  return (
    <Box
      sx={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 2,
      }}
    >
      <Box sx={{ position: "absolute", inset: 0, bgcolor: "rgba(0,0,0,0.3)" }} />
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
            ...(i === 0 && {
              borderTopWidth: 3,
              borderLeftWidth: 3,
              borderTopLeftRadius: 6,
            }),
            ...(i === 1 && {
              borderTopWidth: 3,
              borderRightWidth: 3,
              borderTopRightRadius: 6,
            }),
            ...(i === 2 && {
              borderBottomWidth: 3,
              borderLeftWidth: 3,
              borderBottomLeftRadius: 6,
            }),
            ...(i === 3 && {
              borderBottomWidth: 3,
              borderRightWidth: 3,
              borderBottomRightRadius: 6,
            }),
            animation: `${cornerPulse} 1.5s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
            ...pos,
          }}
        />
      ))}
      {scanning && (
        <Box
          sx={{
            position: "absolute",
            left: "calc(50% - 36%)",
            width: "72%",
            height: 3,
            borderRadius: 2,
            background:
              "linear-gradient(90deg, transparent, #29524a, #9fdf9c, #29524a, transparent)",
            animation: `${scanLine} 2s ease-in-out infinite`,
            boxShadow:
              "0 0 16px rgba(41,82,74,0.6), 0 0 4px rgba(159,223,156,0.8)",
          }}
        />
      )}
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

function OfflinePlaceholder({ onStart }: { onStart: () => void }) {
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
          bgcolor: "rgba(41,82,74,0.04)",
          bottom: -60,
          left: -60,
        }}
      />
      <Box
        sx={{
          width: 88,
          height: 88,
          borderRadius: 4,
          bgcolor: "rgba(41,82,74,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          mb: 2,
          zIndex: 1,
        }}
      >
        <CameraAlt sx={{ fontSize: 44, color: "primary.main" }} />
      </Box>
      <Typography variant="h6" fontWeight={700} zIndex={1} mb={1}>
        Ready to scan
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        textAlign="center"
        px={4}
        mb={3}
        zIndex={1}
      >
        Point your camera at a product barcode to see ingredients and health scores.
      </Typography>
      <Button
        variant="contained"
        size="large"
        startIcon={<QrCodeScanner />}
        onClick={onStart}
        sx={{ px: 4, py: 1.5, borderRadius: 4, fontWeight: 700, zIndex: 1 }}
      >
        Start Camera
      </Button>
    </Box>
  );
}

function ErrorCard({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card
      sx={{
        maxWidth: 460,
        width: "100%",
        borderRadius: 4,
        animation: `${fadeIn} 0.4s ease`,
        border: "1px solid rgba(211,47,47,0.2)",
      }}
    >
      <CardContent sx={{ textAlign: "center", py: 4 }}>
        <ErrorOutline sx={{ fontSize: 48, color: "error.main", mb: 1 }} />
        <Typography variant="h6" fontWeight={700} gutterBottom>
          Camera Error
        </Typography>
        <Typography color="text.secondary" mb={3}>
          {message}
        </Typography>
        <Button
          variant="contained"
          startIcon={<RestartAlt />}
          onClick={onRetry}
          sx={{ borderRadius: 3, fontWeight: 700 }}
        >
          Try Again
        </Button>
      </CardContent>
    </Card>
  );
}

export default function BarcodeScanner() {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scanningRef = useRef(false);
  const mountedRef = useRef(true);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    scanningRef.current = false;
    setScanning(false);
    const video = videoRef.current;
    if (video?.srcObject) {
      const stream = video.srcObject as MediaStream;
      stream.getTracks().forEach((t) => t.stop());
      video.srcObject = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCamera();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (!cameraActive) return;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (!mountedRef.current || !videoRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setScanning(true);
        scanningRef.current = true;

        const detector = new BarcodeDetector({
          formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "qr_code"],
        });

        const loop = async () => {
          if (!scanningRef.current || !mountedRef.current || !videoRef.current) {
            return;
          }
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0) {
              const code = barcodes[0].rawValue;
              scanningRef.current = false;
              setScanning(false);
              stopCamera();
              setCameraActive(false);
              router.push(`/product/${code}`);
              return;
            }
          } catch {
            // detection frame error, continue
          }
          if (scanningRef.current && mountedRef.current) {
            requestAnimationFrame(loop);
          }
        };
        loop();
      } catch (err) {
        if (mountedRef.current) {
          const name = err instanceof Error ? err.name : "";
          if (name === "NotAllowedError" || name === "PermissionDeniedError") {
            setError(
              "Camera access was denied. Please allow camera access in your browser settings."
            );
          } else if (name === "NotFoundError") {
            setError("No camera found on this device.");
          } else {
            setError("Could not start the camera. Please try again.");
          }
          setCameraActive(false);
        }
      }
    };

    startCamera();
    const video = videoRef.current;
    return () => {
      scanningRef.current = false;
      setScanning(false);
      if (video?.srcObject) {
        const stream = video.srcObject as MediaStream;
        stream.getTracks().forEach((t) => t.stop());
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
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#e8f5e9",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pt: 2,
        px: 2,
      }}
    >
      <Box sx={{ textAlign: "center", mb: 3, animation: `${fadeIn} 0.4s ease` }}>
        <Typography variant="h5" fontWeight={800}>
          Barcode Scanner
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          {cameraActive
            ? "Align barcode within the frame"
            : "Scan products to view health data"}
        </Typography>
      </Box>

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
            muted
            playsInline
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

      {!cameraActive && !error && <OfflinePlaceholder onStart={handleStart} />}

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

      {error && <ErrorCard message={error} onRetry={handleStart} />}

      {!cameraActive && !error && (
        <Box sx={{ mt: 1, animation: `${fadeIn} 0.6s ease` }}>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ cursor: "pointer", "&:hover": { color: "primary.main" } }}
            onClick={() => {
              const code = prompt("Enter a barcode number manually:");
              if (code?.trim()) {
                router.push(`/product/${code.trim()}`);
              }
            }}
          >
            Or enter barcode manually
          </Typography>
        </Box>
      )}
    </Box>
  );
}
