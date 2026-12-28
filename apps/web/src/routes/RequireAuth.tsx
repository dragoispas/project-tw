import { useAuth } from "@clerk/react";
import { Navigate, Outlet, useLocation } from "react-router";

import { Box, Spinner } from "@atoms";
import { paths } from "@/routes/paths";

export function RequireAuth() {
  const { isLoaded, isSignedIn } = useAuth();
  const location = useLocation();

  if (!isLoaded) {
    return (
      <Box as="main" className="grid min-h-dvh place-items-center">
        <Spinner label="Checking session" />
      </Box>
    );
  }

  if (!isSignedIn) {
    const redirectUrl = `${location.pathname}${location.search}${location.hash}`;
    const params = new URLSearchParams({ redirect_url: redirectUrl });
    return <Navigate to={`${paths.signIn}?${params.toString()}`} replace />;
  }

  return <Outlet />;
}
