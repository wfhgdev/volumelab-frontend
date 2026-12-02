import http from 'node:http'

const PORT = Number(process.env.DEMO_API_PORT ?? 5174)
const USER_ID = 7

// 4 semanas de entrenamiento. Cada semana suma:
// dinámico de la sesión A + isométrico de la A + dinámico de la B + isométrico de la B.
const WEEKS = [
  { monday: '2026-10-05', loads: [180, 60, 200, 80], weights: [78.0, 77.6] },
  { monday: '2026-10-12', loads: [200, 70, 220, 120], weights: [77.1, 76.7] },
  { monday: '2026-10-19', loads: [190, 90, 210, 90], weights: [76.2, 75.9] },
  { monday: '2026-10-26', loads: [230, 110, 240, 120], weights: [75.2, 74.8] },
]

function addDays(dateString, days) {
  const [year, month, day] = dateString.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day + days))
  return date.toISOString().slice(0, 10)
}

function buildDemoData() {
  const weights = []
  const sessions = []
  const sets = []
  let weightId = 1
  let sessionId = 101
  let setId = 1

  WEEKS.forEach((week, weekIndex) => {
    const sessionDates = [week.monday, addDays(week.monday, 3)]

    week.weights.forEach((weight, entryIndex) => {
      weights.push({
        id: weightId++,
        user_id: USER_ID,
        weight_kg: weight.toFixed(2),
        created_at: `${addDays(week.monday, entryIndex * 3 + 1)}T09:00:00`,
      })
    })

    sessionDates.forEach((sessionDate, sessionIndex) => {
      const session = {
        id: sessionId++,
        user_id: USER_ID,
        week_id: null,
        title: `Semana ${weekIndex + 1} · Sesión ${sessionIndex + 1}`,
        session_date: sessionDate,
        current_bodyweight_kg: week.weights[sessionIndex].toFixed(2),
        observation: null,
        created_at: `${sessionDate}T18:00:00`,
        closed_at: `${sessionDate}T19:30:00`,
        public: false,
        status: 'CERRADO',
      }
      sessions.push(session)

      const dynamicLoad = week.loads[sessionIndex * 2]
      const isometricLoad = week.loads[sessionIndex * 2 + 1]

      sets.push({
        id: setId++,
        session_id: session.id,
        exercise_id: 1,
        exercise_order: 1,
        set_number: 1,
        added_weight_kg: '60.00',
        reps: 10,
        duration_second: null,
        rir: 2,
        note: null,
        effective_weight_kg: '60.00',
        one_rm_kg: '80.00',
        one_rm_percentage: '75.00',
        volume_load: dynamicLoad.toFixed(3),
        completed: true,
      })
      sets.push({
        id: setId++,
        session_id: session.id,
        exercise_id: 2,
        exercise_order: 2,
        set_number: 1,
        added_weight_kg: '45.00',
        reps: null,
        duration_second: 30,
        rir: null,
        note: null,
        effective_weight_kg: '45.00',
        one_rm_kg: null,
        one_rm_percentage: null,
        volume_load: isometricLoad.toFixed(3),
        completed: true,
      })
    })
  })

  return { weights, sessions, sets }
}

const { weights, sessions, sets } = buildDemoData()

const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Content-Type': 'application/json',
}

function sendJson(res, status, payload) {
  res.writeHead(status, headers)
  res.end(payload === null ? '' : JSON.stringify(payload))
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, headers)
    res.end()
    return
  }

  const path = new URL(req.url, `http://127.0.0.1:${PORT}`).pathname

  if (path === '/auth/me' && req.method === 'GET') {
    sendJson(res, 200, {
      id: USER_ID,
      email: 'ana@volumelab.test',
      name: 'Ana',
      lastname: 'López',
    })
    return
  }

  if (path === '/weight-history/' && req.method === 'GET') {
    sendJson(res, 200, weights)
    return
  }

  if (path === '/weight-history/' && req.method === 'POST') {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
    })
    req.on('end', () => {
      const payload = JSON.parse(raw || '{}')
      const created = {
        id: weights.length + 1,
        user_id: USER_ID,
        weight_kg: Number(payload.weight_kg).toFixed(2),
        created_at: new Date().toISOString().slice(0, 19),
      }
      weights.push(created)
      sendJson(res, 201, created)
    })
    return
  }

  if (path === '/workout-sessions/' && req.method === 'GET') {
    sendJson(res, 200, sessions)
    return
  }

  if (path === '/workout-sets/' && req.method === 'GET') {
    sendJson(res, 200, sets)
    return
  }

  if (path.startsWith('/app-users/') && req.method === 'DELETE') {
    sendJson(res, 204, null)
    return
  }

  sendJson(res, 404, { detail: 'Not found' })
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Seeder listo: 4 semanas simuladas en http://127.0.0.1:${PORT}`)
})
