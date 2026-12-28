import { useEffect, useState } from 'react'
import { SignOutButton, useAuth } from '@clerk/react'
import { toast } from '@atoms'

export function AccountPage() {
  const { getToken } = useAuth()
  const [userId, setUserId] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false
    async function load() {
      const token = await getToken()
      const response = await fetch('/me', { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) {
        if (!ignore) toast.error('Could not load the account')
        return
      }
      const body = await response.json() as { id: string }
      if (!ignore) setUserId(body.id)
    }
    load().catch(() => {
      if (!ignore) toast.error('Could not load the account')
    })
    return () => {
      ignore = true
    }
  }, [getToken])

  return (
    <>
      <h1>Account</h1>
      <p>Game user {userId ?? '…'}</p>
      <SignOutButton>
        <button type="button" className="logout">Log out</button>
      </SignOutButton>
    </>
  )
}
