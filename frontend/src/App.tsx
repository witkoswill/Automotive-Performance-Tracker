
import { useState, useEffect } from 'react'
import './App.css'

interface Telemetry {
  rpm: number
  speed: number
  gear: number
  boost_psi: number
  coolant_temp: number
  intake_temp: number
  throttle_position: number
}

interface DrivingSession {
  id: number
  start_time: string
  end_time: string | null
  is_active: boolean
  telemetry_count: number
}

interface TelemetryRecord {
  id: number
  timestamp: string
  rpm: number
  speed: number
  gear: number
  boost_psi: number
  coolant_temp: number
  intake_temp: number
  throttle_position: number
}

function App() {
  const [telemetry, setTelemetry] = useState<Telemetry>({
    rpm: 900,
    speed: 0,
    gear: 1,
    boost_psi: 0,
    coolant_temp: 85,
    intake_temp: 25,
    throttle_position: 0
  })

  const [isConnected, setIsConnected] = useState(false)
  const [throttle, setThrottle] = useState(0)
  const [brake, setBrake] = useState(0)

  const [sessionId, setSessionId] = useState<number | null>(null)
  const [sessionActive, setSessionActive] = useState(false)
  const [sessions, setSessions] = useState<DrivingSession[]>([])

  const [selectedSession, setSelectedSession] = useState<number | null>(null)
  const [sessionTelemetry, setSessionTelemetry] = useState<TelemetryRecord[]>([])

  const updateControls = async (
    newThrottle: number,
    newBrake: number
  ) => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/telemetry/controls',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            throttle: newThrottle,
            brake: newBrake
          })
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update driver controls')
      }

      setThrottle(newThrottle)
      setBrake(newBrake)
    } catch (error) {
      console.error('Control update error:', error)
    }
  }

  const fetchSessions = async () => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/telemetry/sessions'
      )

      if (!response.ok) {
        throw new Error('Failed to fetch driving sessions')
      }

      const data: DrivingSession[] = await response.json()
      setSessions(data)
    } catch (error) {
      console.error('Session history error:', error)
    }
  }

  const fetchSessionTelemetry = async (sessionId: number) => {
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/telemetry/sessions/${sessionId}/telemetry`
      )

      if (!response.ok) {
        throw new Error('Failed to fetch session telemetry')
      }

      const data: TelemetryRecord[] = await response.json()

      setSessionTelemetry(data)
      setSelectedSession(sessionId)
    } catch (error) {
      console.error('Session telemetry error:', error)
    }
  }

  const startSession = async () => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/telemetry/sessions/start',
        {
          method: 'POST'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to start driving session')
      }

      const data = await response.json()

      setSessionId(data.session_id)
      setSessionActive(true)

      await fetchSessions()
    } catch (error) {
      console.error('Session start error:', error)
    }
  }

  const stopSession = async () => {
    try {
      const response = await fetch(
        'http://127.0.0.1:8000/telemetry/sessions/stop',
        {
          method: 'POST'
        }
      )

      if (!response.ok) {
        throw new Error('Failed to stop driving session')
      }

      setSessionActive(false)
      setSessionId(null)

      await fetchSessions()

      if (selectedSession !== null) {
        await fetchSessionTelemetry(selectedSession)
      }
    } catch (error) {
      console.error('Session stop error:', error)
    }
  }

  useEffect(() => {
    const fetchTelemetry = async () => {
      try {
        const response = await fetch(
          'http://127.0.0.1:8000/telemetry/live'
        )

        if (!response.ok) {
          throw new Error('Failed to fetch telemetry')
        }

        const data: Telemetry = await response.json()

        setTelemetry(data)
        setIsConnected(true)
      } catch (error) {
        console.error('Telemetry connection error:', error)
        setIsConnected(false)
      }
    }

    fetchTelemetry()
    fetchSessions()

    const interval = setInterval(fetchTelemetry, 250)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="dashboard">
      <header className="topbar">
        <div className="brand">
          <h1>BOOST<span>LAB</span></h1>
          <p>AUTOMOTIVE PERFORMANCE TRACKER</p>
        </div>

        <div className="status">
          <span
            className="status-dot"
            style={{
              background: isConnected ? '#22c55e' : '#ef4444'
            }}
          ></span>
          {isConnected ? 'SIMULATOR ONLINE' : 'SIMULATOR OFFLINE'}
        </div>
      </header>

      <main className="main-content">
        <section className="welcome">
          <div>
            <p className="eyebrow">VEHICLE OVERVIEW</p>
            <h2>Performance Dashboard</h2>
            <p className="subtitle">2010 Mazdaspeed 3</p>
          </div>

          <div className="session-card">
            <span>DRIVING SESSION</span>
            <h3>{sessionActive ? 'Session Active' : 'Not Started'}</h3>
            <p>
              {sessionActive
                ? `Session #${sessionId} is in progress`
                : 'Ready to drive'}
            </p>
          </div>
        </section>

        <section className="primary-grid">
          <div className="metric-card">
            <p className="metric-label">ENGINE SPEED</p>
            <div className="metric-value">
              {telemetry.rpm} <span>RPM</span>
            </div>
            <div className="metric-track">
              <div
                className="metric-fill rpm-fill"
                style={{
                  width: `${Math.min(100, (telemetry.rpm / 6500) * 100)}%`
                }}
              ></div>
            </div>
            <p className="metric-footer">
              {telemetry.rpm <= 1000 ? 'IDLE' : 'RUNNING'}
            </p>
          </div>

          <div className="metric-card">
            <p className="metric-label">VEHICLE SPEED</p>
            <div className="metric-value">
              {telemetry.speed} <span>MPH</span>
            </div>
            <div className="metric-track">
              <div
                className="metric-fill speed-fill"
                style={{
                  width: `${Math.min(100, (telemetry.speed / 155) * 100)}%`
                }}
              ></div>
            </div>
            <p className="metric-footer">GEAR {telemetry.gear}</p>
          </div>

          <div className="metric-card boost-card">
            <p className="metric-label">TURBO BOOST</p>
            <div className="metric-value">
              {telemetry.boost_psi.toFixed(1)} <span>PSI</span>
            </div>
            <div className="metric-track">
              <div
                className="metric-fill boost-fill"
                style={{
                  width: `${Math.min(100, (telemetry.boost_psi / 18) * 100)}%`
                }}
              ></div>
            </div>
            <p className="metric-footer">
              {telemetry.boost_psi > 0 ? 'BOOST ACTIVE' : 'NO BOOST'}
            </p>
          </div>
        </section>

        <section className="secondary-grid">
          <div className="metric-card">
            <p className="metric-label">COOLANT TEMPERATURE</p>
            <div className="metric-value">
              {telemetry.coolant_temp} <span>°C</span>
            </div>
            <p className="metric-footer">NORMAL</p>
          </div>

          <div className="metric-card">
            <p className="metric-label">INTAKE TEMPERATURE</p>
            <div className="metric-value">
              {telemetry.intake_temp} <span>°C</span>
            </div>
            <p className="metric-footer">NORMAL</p>
          </div>

          <div className="metric-card">
            <p className="metric-label">THROTTLE POSITION</p>
            <div className="metric-value">
              {telemetry.throttle_position} <span>%</span>
            </div>
            <p className="metric-footer">
              {telemetry.throttle_position > 0 ? 'OPEN' : 'CLOSED'}
            </p>
          </div>
        </section>

        <section className="controls-card">
          <div className="controls-heading">
            <p className="eyebrow">DRIVER CONTROLS</p>
            <h3>Simulation Controls</h3>
            <p>Adjust throttle and braking to control the engine simulator.</p>
          </div>

          <div className="control-sliders">
            <div className="control-slider">
              <label htmlFor="throttle">
                THROTTLE: {throttle}%
              </label>
              <input
                id="throttle"
                type="range"
                min="0"
                max="100"
                value={throttle}
                onChange={(event) =>
                  updateControls(Number(event.target.value), brake)
                }
              />
            </div>

            <div className="control-slider">
              <label htmlFor="brake">
                BRAKE: {brake}%
              </label>
              <input
                id="brake"
                type="range"
                min="0"
                max="100"
                value={brake}
                onChange={(event) =>
                  updateControls(throttle, Number(event.target.value))
                }
              />
            </div>
          </div>

          <div className="control-buttons">
            <button
              onClick={startSession}
              disabled={sessionActive}
            >
              START SESSION
            </button>

            <button
              onClick={stopSession}
              disabled={!sessionActive}
            >
              STOP SESSION
            </button>
          </div>
        </section>

        <section className="history-section">
          <div className="history-heading">
            <p className="eyebrow">DRIVING DATA</p>
            <h3>Session History</h3>
            <p>Review your previous driving sessions.</p>
          </div>

          <div className="session-history">
            {sessions.length === 0 ? (
              <p>No driving sessions recorded yet.</p>
            ) : (
              sessions.map((session) => (
                <div
                  className="history-card"
                  key={session.id}
                  onClick={() => fetchSessionTelemetry(session.id)}
                  style={{
                    cursor: 'pointer',
                    border: selectedSession === session.id
                      ? '1px solid #ef4444'
                      : undefined
                  }}
                >
                  <div>
                    <span>SESSION</span>
                    <h4>#{session.id}</h4>
                  </div>

                  <div>
                    <span>START TIME</span>
                    <p>
                      {new Date(session.start_time).toLocaleString()}
                    </p>
                  </div>

                  <div>
                    <span>END TIME</span>
                    <p>
                      {session.end_time
                        ? new Date(session.end_time).toLocaleString()
                        : 'In Progress'}
                    </p>
                  </div>

                  <div>
                    <span>STATUS</span>
                    <p>
                      {session.is_active ? 'ACTIVE' : 'COMPLETED'}
                    </p>
                  </div>

                  <div>
                    <span>TELEMETRY RECORDS</span>
                    <p>{session.telemetry_count}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {selectedSession !== null && (
          <section className="history-section">
            <div className="history-heading">
              <p className="eyebrow">SESSION DATA</p>
              <h3>Session #{selectedSession} Telemetry</h3>
              <p>Recorded vehicle data from this driving session.</p>
            </div>

            {sessionTelemetry.length === 0 ? (
              <p>No telemetry records found for this session.</p>
            ) : (
              <div className="session-history">
                {sessionTelemetry.map((record) => (
                  <div className="history-card" key={record.id}>
                    <div>
                      <span>TIME</span>
                      <p>
                        {new Date(record.timestamp).toLocaleTimeString()}
                      </p>
                    </div>

                    <div>
                      <span>RPM</span>
                      <p>{record.rpm}</p>
                    </div>

                    <div>
                      <span>SPEED</span>
                      <p>{record.speed.toFixed(1)} MPH</p>
                    </div>

                    <div>
                      <span>BOOST</span>
                      <p>{record.boost_psi.toFixed(1)} PSI</p>
                    </div>

                    <div>
                      <span>GEAR</span>
                      <p>{record.gear}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>
        BOOSTLAB APT <span>•</span> DEVELOPMENT BUILD
      </footer>
    </div>
  )
}

export default App
