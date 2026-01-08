type Flight = {
  id: string
  fromLat: number
  fromLng: number
  toLat: number
  toLng: number
  fromCity?: string
  toCity?: string
  flightDate?: string
}

function haversine(aLat: number, aLon: number, bLat: number, bLon: number) {
  const toRad = (d: number) => (d * Math.PI) / 180
  const R = 6371 
  const dLat = toRad(bLat - aLat)
  const dLon = toRad(bLon - aLon)
  const lat1 = toRad(aLat)
  const lat2 = toRad(bLat)

  const sinDLat = Math.sin(dLat / 2)
  const sinDLon = Math.sin(dLon / 2)
  const a = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function formatKm(km: number) {
  const nf0 = new Intl.NumberFormat()
  const nf1 = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 })
  if (km >= 10) return nf0.format(Math.round(km)) + ' km'
  return nf1.format(Math.round(km * 10) / 10) + ' km'
}

export default function StatsPanel({ flights }: { flights: Flight[] }) {
  if (!flights || flights.length === 0) return null

  const distances = flights.map((f) => haversine(f.fromLat, f.fromLng, f.toLat, f.toLng))
  const total = distances.reduce((s, v) => s + v, 0)
  const longest = Math.max(...distances)
  const shortest = Math.min(...distances)

  const destCounts: Record<string, number> = {}
  for (const f of flights) {
    const dest = (f.toCity || 'Unknown').trim()
    destCounts[dest] = (destCounts[dest] || 0) + 1
  }
  const topCities = Object.entries(destCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)

    
  function Podium({ items }: { items: [string, number][] }) {
    const [first = ['Unknown', 0], second = ['Unknown', 0], third = ['Unknown', 0]] = items
    const max = Math.max(first[1], second[1], third[1], 1)
      const h = 28
      const h1 = Math.round((first[1] / max) * h) + 12
      const h2 = Math.round((second[1] / max) * h) + 8
      const h3 = Math.round((third[1] / max) * h) + 8

    return (
      <div className="podium" style={{ display: 'flex', justifyContent: 'center', gap: 6, alignItems: 'flex-end' }}>
        <div style={{ textAlign: 'center', width: 70 }}>
            <div className="podium-bar podium-second" style={{ width: '100%', height: h2, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 2, borderRadius: 4, fontSize: 10 }}>
            <div style={{ fontWeight: 700 }}>{second[0]}</div>
          </div>
          <div style={{ marginTop: 6, opacity: 0.8, fontSize: 12 }}>{second[1]}</div>
        </div>

        <div style={{ textAlign: 'center', width: 86 }}>
            <div className="podium-bar podium-first" style={{ width: '100%', height: h1, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 2, borderRadius: 4, fontSize: 11 }}>
            <div style={{ fontWeight: 700 }}>{first[0]}</div>
          </div>
          <div style={{ marginTop: 6, opacity: 0.8, fontSize: 12 }}>{first[1]}</div>
        </div>

        <div style={{ textAlign: 'center', width: 70 }}>
            <div className="podium-bar podium-third" style={{ width: '100%', height: h3, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: 2, borderRadius: 4, fontSize: 10 }}>
            <div style={{ fontWeight: 700 }}>{third[0]}</div>
          </div>
          <div style={{ marginTop: 6, opacity: 0.8, fontSize: 12 }}>{third[1]}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="airport-panel" style={{ marginTop: 8, maxHeight: 160, overflowY: 'auto', padding: 8 }}>
      <h3 style={{ marginTop: 0, marginBottom: 8, textAlign: 'left', fontSize: 13 }}>Stats</h3>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}>
        <div style={{ flex: '0 0 auto', minWidth: 180, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <div className="stat card-elevated" style={{ padding: 6, textAlign: 'center' }}>
              <div style={{ fontSize: 11, opacity: 0.8 }}>Total distance</div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{formatKm(total)}</div>
            </div>

            <div className="stat card-elevated" style={{ padding: 6, textAlign: 'center' }}>
              <div style={{ fontSize: 11, opacity: 0.8 }}>Longest</div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{formatKm(longest)}</div>
            </div>

            <div className="stat card-elevated" style={{ padding: 6, textAlign: 'center' }}>
              <div style={{ fontSize: 11, opacity: 0.8 }}>Shortest</div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{formatKm(shortest)}</div>
            </div>
          </div>
        </div>

        <div style={{ width: 260, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, opacity: 0.8, textAlign: 'center' }}>Top destinations</div>
            <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}>
              <Podium items={topCities as [string, number][]} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
