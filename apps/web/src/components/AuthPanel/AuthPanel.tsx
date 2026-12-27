import { Box, Headline, Image, Stack, Text } from "@atoms";
import loginImage from "@/assets/images/login.jpeg";

import {
  authPanelDrawerClasses,
  authPanelDrawerInnerClasses,
  authPanelHeroBodyClasses,
  authPanelHeroClasses,
  authPanelHeroCopyClasses,
  authPanelHeroTitleClasses,
  authPanelImageClasses,
  authPanelRootClasses,
  authPanelScrimClasses,
  authPanelStageClasses,
} from "./styles";
import type { AuthPanelProps } from "./types";

export function AuthPanel({ title, subtitle, children }: AuthPanelProps) {
  return (
    <Box as="main" className={authPanelRootClasses}>
      <Image
        src={loginImage}
        alt=""
        layout="cover"
        loading="eager"
        className={authPanelImageClasses}
      />
      <Box className={authPanelScrimClasses} />
      <Box className={authPanelStageClasses}>
        <Box className={authPanelHeroClasses}>
          <Stack gap="sm" align="center" className={authPanelHeroCopyClasses}>
            <Text
              as="h1"
              variant="display"
              color="custom"
              align="center"
              className={authPanelHeroTitleClasses}
            >
              Claim your place. Grow your kingdom.
            </Text>
            <Text
              variant="body"
              color="custom"
              align="center"
              className={authPanelHeroBodyClasses}
            >
              Enter the shared world, grow your kingdom, and march with your
              allies.
            </Text>
          </Stack>
        </Box>
        <Box as="aside" className={authPanelDrawerClasses}>
          <Stack
            gap="lg"
            align="center"
            className={authPanelDrawerInnerClasses}
          >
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
