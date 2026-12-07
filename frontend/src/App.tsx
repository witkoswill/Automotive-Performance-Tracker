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

    const interval = setInterval(fetchTelemetry, 1000)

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
            <h3>Not Started</h3>
            <p>Ready to drive</p>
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
            <button disabled>START SESSION</button>
            <button disabled>STOP SESSION</button>
          </div>
        </section>
      </main>

      <footer>
        BOOSTLAB APT <span>•</span> DEVELOPMENT BUILD
      </footer>
    </div>
  )
}

export default App
