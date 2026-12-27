import { SignIn } from "@clerk/react";

import { Box, Spinner } from "@atoms";
import { AuthPanel } from "@components/AuthPanel";
import { CLERK_AUTH_APPEARANCE } from "@/constants/clerk";
import { paths } from "@/routes/paths";

export function SignInPage() {
  return (
    <AuthPanel title="Sign in" subtitle="Enter the shared world.">
      <SignIn
        path={paths.signIn}
        routing="path"
        signUpUrl={paths.signUp}
        fallbackRedirectUrl={paths.map}
        appearance={CLERK_AUTH_APPEARANCE}
        fallback={
          <Box className="grid min-h-40 place-items-center">
            <Spinner label="Loading sign in" />
          </Box>
        }
      />
    </AuthPanel>
  );
}
