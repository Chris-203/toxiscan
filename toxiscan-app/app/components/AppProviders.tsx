"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ThemeProvider, Toolbar, GlobalStyles } from "@mui/material";
import CustomTheme from "./Theme";
import CustomAppBar from "./CustomAppBar";

const AUTH_PATHS = ["/sign-in", "/sign-up"];
const GREEN_BG_PATHS = ["/about", "/faq", "/contact"];

interface AppProvidersProps {
  children: ReactNode;
  backgroundColor?: string;
}

export default function AppProviders({
  children,
  backgroundColor = "#e8f5e9",
}: AppProvidersProps) {
  const pathname = usePathname();
  const showAppBar = !AUTH_PATHS.some((path) => pathname.startsWith(path));
  const pageBackground = GREEN_BG_PATHS.some((path) => pathname.startsWith(path))
    ? "#9fdf9c"
    : backgroundColor;

  return (
    <ThemeProvider theme={CustomTheme}>
      <GlobalStyles
        styles={{
          body: {
            backgroundColor: pageBackground,
          },
        }}
      />
      {showAppBar && (
        <>
          <CustomAppBar />
          <Toolbar />
        </>
      )}
      {children}
    </ThemeProvider>
  );
}
