import { useEffect, useState } from 'react'
import { addFlight, getFlights, deleteFlight, type Flight } from './api'
import './App.css'
import WorldMap from './components/WorldMap'
import StatsPanel from './components/StatsPanel'
import worldDataRaw from './data/map.geojson?raw'
import europeDataRaw from './data/europe.geojson?raw'


type FormState = {
  fromCity: string
  fromLat: string
  fromLng: string
  toCity: string
  toLat: string
  toLng: string
  flightDate: string
  notes: string
}

const emptyForm: FormState = {
  fromCity: '',
  fromLat: '',
  fromLng: '',
  toCity: '',
  toLat: '',
  toLng: '',
  flightDate: '',
  notes: '',
}


export default function App() {
  const [flights, setFlights] = useState<Flight[]>([])
  const mapFlights = flights.map((f) => ({
    fromLat: Number(f.fromLat),
    fromLng: Number(f.fromLng),
    toLat: Number(f.toLat),
    toLng: Number(f.toLng),
  }))
  const statsFlights = flights.map((f) => ({
    ...f,
    fromLat: Number(f.fromLat),
    fromLng: Number(f.fromLng),
    toLat: Number(f.toLat),
    toLng: Number(f.toLng),
  }))
  const [form, setForm] = useState<FormState>(emptyForm)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState<string>('')

  async function refresh() {
    setErr('')
    const items = await getFlights()
    setFlights(items)
  }

  useEffect(() => {
    refresh().catch((e) => setErr(String(e)))
  }, [])

  // set the page/tab title
  useEffect(() => {
    document.title = 'Flight Journal'
  }, [])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      const created = await addFlight({
        fromCity: form.fromCity,
        fromLat: Number(form.fromLat),
        fromLng: Number(form.fromLng),
        toCity: form.toCity,
        toLat: Number(form.toLat),
        toLng: Number(form.toLng),
        flightDate: form.flightDate,
        notes: form.notes,
      })
      setForm(emptyForm)
      setFlights((prev) => [created, ...prev])
    } catch (e) {
      setErr(String(e))
    } finally {
      setLoading(false)
    }
  }

  async function onDelete(id: string) {
    if (!confirm('Delete this flight?')) return
    try {
      setErr('')
      await deleteFlight(id)
      setFlights((p) => p.filter((f) => f.id !== id))
    } catch (e) {
      setErr(String(e))
    }
  }

  // Geocode a city name using Nominatim and fill lat/lng fields
  async function geocodeAndFill(cityField: keyof FormState, latField: keyof FormState, lngField: keyof FormState) {
    const city = form[cityField]?.trim();
    if (!city) return;
    try {
      setErr('');
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}&limit=1`
      );
      if (!resp.ok) throw new Error('Geocoding request failed');
      const results = await resp.json();
      if (results && results.length > 0) {
        const { lat, lon } = results[0];
        setForm((p) => ({ ...p, [latField]: String(lat), [lngField]: String(lon) }));
      } else {
        setErr(`No coordinates found for "${city}"`);
      }
    } catch (e) {
      setErr(String(e));
    }
  }

  function bind(name: keyof FormState) {
    return {
      value: form[name],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        setForm((p) => ({ ...p, [name]: e.target.value })),
    }
  }

  return (
    <div id="app-root">
      <header className="brand">
        <span className="brand-main">Flight Journal</span>
        <div className="plane-wrapper" aria-hidden>
          <svg className="plane" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9L2 14v2l8-1v3l-2 1v1l4-1 4 1v-1l-2-1v-3l8 1z" />
          </svg>
        </div>
      </header>

      {err && <div className="airport-panel" style={{ marginBottom: 12 }}><b>Error:</b> {err}</div>}

      <div className="layout">
        <div className="left">
          <div className="search-form airport-panel">
            <form onSubmit={onSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <input className="example" placeholder="From city, country (e.g. Bucharest, Romania)" {...bind('fromCity')} onBlur={() => geocodeAndFill('fromCity', 'fromLat', 'fromLng')} required />
                <input className="example" placeholder="To city, country (e.g. Paris, France)" {...bind('toCity')} onBlur={() => geocodeAndFill('toCity', 'toLat', 'toLng')} required />
              </div>

              <div className="field-row" style={{ marginTop: 10 }}>
                <input className="example" placeholder="From lat (44.4268)" {...bind('fromLat')} required />
                <input className="example" placeholder="From lng (26.1025)" {...bind('fromLng')} required />
                <input className="example" placeholder="Date (YYYY-MM-DD)" {...bind('flightDate')} required />
              </div>

              <div className="field-row" style={{ marginTop: 10 }}>
                <input className="example" placeholder="To lat (48.8566)" {...bind('toLat')} required />
                <input className="example" placeholder="To lng (2.3522)" {...bind('toLng')} required />
                <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Saving...' : 'Add flight'}</button>
              </div>

              <textarea placeholder="Notes (optional)" {...bind('notes')} rows={2} style={{ marginTop: 10 }} />
            </form>
          </div>

          <div className="airport-panel results-area">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Saved flights ({flights.length})</h2>
              <button className="btn-primary" onClick={() => refresh().catch((e) => setErr(String(e)))}>Refresh</button>
            </div>

            <div className="results single-col" style={{ marginTop: 12 }}>
              {flights.map((f) => (
                <div key={f.id} className="flight-card card-elevated ticket">
                  <div className="card-header-row">
                        <div className="card-header-left">
                          <div className="flight-header">{f.fromCity} → {f.toCity}</div>
                        </div>
                  </div>

                  <div className="ticket-separator" />

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 6 }}>
                    <div className="card-price">{f.flightDate}</div>
                  </div>

                      <div className="flight-body">
                        {f.notes && <div className="flight-notes" style={{ marginTop: 6 }}>{f.notes}</div>}
                      </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button className="icon-btn" onClick={() => onDelete(f.id)} aria-label="Delete flight">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                        <path d="M3 6h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M8 6v12a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M10 11v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M14 11v6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>

                  <div style={{ fontSize: 12, opacity: 0.6, marginTop: 6 }}>Created: {f.createdAt}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="right">
          <div className="airport-panel">
            <WorldMap width={850} height={420} worldData={JSON.parse(worldDataRaw) as any} focusData={JSON.parse(europeDataRaw) as any} zoom={2} flights={mapFlights} />
          </div>
          <StatsPanel flights={statsFlights} />
        </div>
      </div>
    </div>
  )
}
