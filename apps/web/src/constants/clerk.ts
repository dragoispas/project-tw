export const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: 'var(--primary)',
    colorPrimaryForeground: 'var(--primary-foreground)',
    colorBackground: 'var(--paper)',
    colorForeground: 'var(--foreground)',
    colorMuted: 'var(--muted)',
    colorMutedForeground: 'var(--muted-foreground)',
    colorInput: 'var(--paper)',
    colorInputForeground: 'var(--foreground)',
    colorBorder: 'var(--border)',
    colorNeutral: 'var(--foreground)',
    colorRing: 'var(--ring)',
    colorDanger: 'var(--destructive)',
    colorSuccess: 'var(--success)',
    colorWarning: 'var(--warning)',
    borderRadius: 'var(--radius)',
    fontFamily: 'inherit',
    fontFamilyButtons: 'inherit',
  },
  elements: {
    formButtonPrimary: {
      backgroundColor: 'var(--primary)',
      color: 'var(--primary-foreground)',
    },
  },
}

export const CLERK_AUTH_APPEARANCE = {
  ...CLERK_APPEARANCE,
  elements: {
    ...CLERK_APPEARANCE.elements,
    rootBox: {
      width: '100%',
      display: 'flex',
      justifyContent: 'center',
    },
    cardBox: {
      width: '100%',
      boxShadow: 'none',
    },
    card: {
      width: '100%',
      backgroundColor: 'transparent',
      boxShadow: 'none',
    },
    headerTitle: 'hidden',
    headerSubtitle: 'hidden',
    footer: {
      backgroundColor: 'transparent',
      backgroundImage: 'none',
    },
    footerAction: {
      backgroundColor: 'transparent',
    },
    socialButtonsBlockButton: {
      backgroundColor: 'var(--paper)',
      color: 'var(--foreground)',
      borderColor: 'var(--border)',
    },
    formFieldInput: {
      backgroundColor: 'var(--paper)',
      color: 'var(--foreground)',
      borderColor: 'var(--input)',
    },
  },
}
