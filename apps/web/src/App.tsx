import { ClerkLoaded, ClerkLoading } from "@clerk/react";

import { Box, Spinner, Stack, Text, Toaster } from "@atoms";
import { AppRoutes } from "@/routes";

export function App() {
  return (
    <>
      <ClerkLoading>
        <Box as="main" className="grid min-h-dvh place-items-center">
          <Stack direction="column" align="center" gap="md">
            <Spinner label="Opening the gates" className="size-18" />
            <Text>Opening the gates...</Text>
          </Stack>
        </Box>
      </ClerkLoading>

      <ClerkLoaded>
        <AppRoutes />
      </ClerkLoaded>

      <Toaster />
    </>
  );
}
