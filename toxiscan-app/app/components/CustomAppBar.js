"use client";
import { useState } from "react";
import {
  Box,
  Button,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Home as HomeIcon,
  Search as SearchIcon,
  Info as InfoIcon,
  HelpOutline as FaqIcon,
  Mail as ContactIcon,
  QrCodeScanner,
} from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";

const navItems = [
  { label: "Home", path: "/", icon: <HomeIcon /> },
  { label: "Search", path: "/search", icon: <SearchIcon /> },
  { label: "About", path: "/about", icon: <InfoIcon /> },
  { label: "FAQ", path: "/faq", icon: <FaqIcon /> },
  { label: "Contact", path: "/contact", icon: <ContactIcon /> },
];

const CustomAppBar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const DrawerList = (
    <Box sx={{ width: 260, pt: 1 }} role="presentation" onClick={() => setDrawerOpen(false)}>
      <Box sx={{ px: 2, py: 2, mb: 1 }}>
        <Typography variant="h6" fontWeight={800} color="primary">
          Toxiscan
        </Typography>
      </Box>
      <List>
        {navItems.map((item) => (
          <ListItem key={item.label} disablePadding sx={{ px: 1, mb: 0.5 }}>
            <ListItemButton
              onClick={() => router.push(item.path)}
              sx={{
                borderRadius: 2,
                "&:hover": { bgcolor: "primary.main", color: "white" },
                "&:hover .MuiListItemIcon-root, &:hover .MuiListItemText-root": {
                  color: "white",
                },
              }}
            >
              <ListItemIcon sx={{ minWidth: 40, color: "primary.main" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{ fontWeight: 600, fontSize: "0.95rem" }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(41,82,74,0.08)",
          color: "text.primary",
        }}
      >
        <Toolbar sx={{ px: { xs: 2, md: 4 } }}>
          <IconButton
            edge="start"
            onClick={() => setDrawerOpen(true)}
            sx={{ color: "primary.main", mr: 1 }}
          >
            <MenuIcon />
          </IconButton>

          <Box
            sx={{ display: "flex", alignItems: "center", gap: 1, cursor: "pointer" }}
            onClick={() => router.push("/")}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: "primary.main",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <QrCodeScanner sx={{ color: "white", fontSize: 20 }} />
            </Box>
            <Typography variant="h6" fontWeight={800} color="primary" sx={{ display: { xs: "none", sm: "block" } }}>
              Toxiscan
            </Typography>
          </Box>

          {!isMobile && (
            <Box sx={{ display: "flex", gap: 1, ml: 4 }}>
              {navItems.map((item) => (
                <Button
                  key={item.label}
                  onClick={() => router.push(item.path)}
                  sx={{
                    color: "text.primary",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    borderRadius: 2,
                    px: 2,
                    "&:hover": {
                      bgcolor: "primary.main",
                      color: "white",
                    },
                  }}
                >
                  {item.label}
                </Button>
              ))}
            </Box>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <SignedOut>
            <Button
              variant="outlined"
              color="primary"
              size="small"
              href="/sign-in"
              sx={{ mr: 1 }}
            >
              Sign In
            </Button>
            <Button
              variant="contained"
              color="primary"
              size="small"
              href="/sign-up"
            >
              Sign Up
            </Button>
          </SignedOut>
          <SignedIn>
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
        </Toolbar>
      </AppBar>

      <Drawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            borderRight: "1px solid rgba(0,0,0,0.06)",
          },
        }}
      >
        {DrawerList}
      </Drawer>
    </>
  );
};

export default CustomAppBar;
