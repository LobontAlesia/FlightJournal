export type Flight = {
  id: string
  fromCity: string
  fromLat: string
  fromLng: string
  toCity: string
  toLat: string
  toLng: string
  flightDate: string
  notes: string
  createdAt: string
}


const BASE = import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE

export async function getFlights(): Promise<Flight[]> {
  const res = await fetch(`${BASE}/flights`)
  if (!res.ok) throw new Error(`GET /flights failed: ${res.status}`)
  const data = await res.json()
  return data.flights ?? []
}

export async function addFlight(input: {
  fromCity: string
  fromLat: number
  fromLng: number
  toCity: string
  toLat: number
  toLng: number
  flightDate: string
  notes?: string
}): Promise<Flight> {
  const res = await fetch(`${BASE}/flights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const t = await res.text()
    throw new Error(`POST /flights failed: ${res.status} ${t}`)
  }
  const data = await res.json()
  return data.flight
}



export async function deleteFlight(id: string): Promise<void> {
  const res = await fetch(`${BASE}/flights/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })
  if (!res.ok) {
    const t = await res.text()
    throw new Error(`DELETE /flights/${id} failed: ${res.status} ${t}`)
  }
}
