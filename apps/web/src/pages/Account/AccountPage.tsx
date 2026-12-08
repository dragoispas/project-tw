import { useEffect, useState } from 'react'
import { SignOutButton, useAuth } from '@clerk/react'

export function AccountPage() {
  const { getToken } = useAuth()
  const [userId, setUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      const token = await getToken()
      const response = await fetch('/me', { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) {
        if (!ignore) setError('Could not load the account')
        return
      }
      const body = await response.json() as { id: string }
      if (!ignore) setUserId(body.id)
    }
    load().catch(() => {
      if (!ignore) setError('Could not load the account')
    })
    return () => {
      ignore = true
    }
  }, [getToken])

  return (
    <>
      <h1>Account</h1>
      {error && <p role="alert">{error}</p>}
      <p>Game user {userId ?? '…'}</p>
      <SignOutButton>
        <button type="button" className="logout">Log out</button>
      </SignOutButton>
    </>
  )
}
