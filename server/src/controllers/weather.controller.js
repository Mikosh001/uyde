const forecastUrl = 'https://api.open-meteo.com/v1/forecast?latitude=51.17&longitude=71.45&current=temperature_2m,wind_speed_10m'

export async function weather(req, res) {
  const unavailable = () => res.status(502).json({ message: 'Weather unavailable' })
  try {
    const response = await fetch(forecastUrl, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) return unavailable()

    const { current } = await response.json()
    const temperatureC = current?.temperature_2m
    const windKmh = current?.wind_speed_10m
    if (!Number.isFinite(temperatureC) || !Number.isFinite(windKmh)) return unavailable()
    res.json({ temperatureC, windKmh })
  } catch {
    return unavailable()
  }
}
