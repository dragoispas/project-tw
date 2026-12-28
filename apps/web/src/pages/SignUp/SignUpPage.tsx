import { SignUp } from "@clerk/react";

import { Box, Spinner } from "@atoms";
import { AuthPanel } from "@components/AuthPanel";
import { CLERK_AUTH_APPEARANCE } from "@/constants/clerk";
import { paths } from "@/routes/paths";

export function SignUpPage() {
  return (
    <AuthPanel title="Sign up" subtitle="Create an account to play.">
      <SignUp
        path={paths.signUp}
        routing="path"
        signInUrl={paths.signIn}
        fallbackRedirectUrl={paths.map}
        appearance={CLERK_AUTH_APPEARANCE}
        fallback={
          <Box className="grid min-h-40 place-items-center">
            <Spinner label="Loading sign up" />
          </Box>
        }
      />
    </AuthPanel>
  );
}
