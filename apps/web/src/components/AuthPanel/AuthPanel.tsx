import { Box, Headline, Image, Stack, Text } from "@atoms";
import loginImage from "@/assets/images/login.jpeg";

import type { AuthPanelProps } from "./types";

export function AuthPanel({ title, subtitle, children }: AuthPanelProps) {
  return (
    <Box as="main" className="relative isolate min-h-dvh overflow-clip bg-overlay">
      <Image
        src={loginImage}
        alt=""
        layout="cover"
        loading="eager"
        className="absolute inset-0"
      />
      <Box className="pointer-events-none absolute inset-0 bg-linear-to-r from-overlay/70 via-overlay/35 to-overlay/10" />
      <Box className="relative z-10 min-h-dvh">
        <Box className="flex min-h-dvh items-center justify-center px-6 py-10 pb-[min(70dvh,36rem)] md:pr-[28rem] md:pb-10 md:pl-12">
          <Stack gap="sm" align="center" className="w-full max-w-xl text-center">
            <Text
              as="h1"
              variant="display"
              color="custom"
              align="center"
              className="max-w-full text-3xl text-balance text-overlay-foreground drop-shadow-md md:text-5xl"
            >
              Claim your place. Grow your kingdom.
            </Text>
            <Text
              variant="body"
              color="custom"
              align="center"
              className="mt-4 max-w-full text-overlay-foreground/90 drop-shadow-md"
            >
              Enter the shared world, grow your kingdom, and march with your
              allies.
            </Text>
          </Stack>
        </Box>
        <Box
          as="aside"
          className="surface-paper absolute inset-x-0 bottom-0 flex max-h-[70dvh] w-full flex-col overflow-y-auto border-border bg-paper/95 px-6 py-8 shadow-xl md:inset-y-0 md:right-0 md:left-auto md:max-h-none md:w-[28rem] md:justify-center md:border-l md:px-8"
        >
          <Stack gap="lg" align="center" className="mx-auto w-full max-w-sm">
            <Headline align="center" className="mb-0 md:mb-0">
              <Headline.Tagline>Project TW</Headline.Tagline>
              <Headline.Title level="h2">{title}</Headline.Title>
              <Headline.Subtitle>{subtitle}</Headline.Subtitle>
            </Headline>
            {children}
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}
