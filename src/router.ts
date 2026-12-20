import { useEffect, useState } from 'react'

function readRoute(): string {
  const h = window.location.hash.replace(/^#\/?/, '')
  return h || 'overzicht'
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}
