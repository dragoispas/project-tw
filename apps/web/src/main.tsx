import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useNavigate } from 'react-router'
import { ClerkProvider } from '@clerk/react'
import { App } from '@/App'
import { CLERK_APPEARANCE } from '@/constants/clerk'
import { paths } from '@/routes/paths'
import './app.css'

function RootLayout() {
  const navigate = useNavigate()

  return (
    <ClerkProvider
      appearance={CLERK_APPEARANCE}
      routerPush={(to) => navigate(to)}
      routerReplace={(to) => navigate(to, { replace: true })}
      signInUrl={paths.signIn}
      signUpUrl={paths.signUp}
      signInFallbackRedirectUrl={paths.map}
      signUpFallbackRedirectUrl={paths.map}
      afterSignOutUrl={paths.signIn}
    >
      <App />
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <RootLayout />
    </BrowserRouter>
  </StrictMode>,
)
