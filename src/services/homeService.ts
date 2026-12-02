import { isAxiosError } from 'axios'
import api from './api'
import type { HomeData, Mesocycle, TrainingWeek, UserProfile, Workout, WorkoutSession } from '@/types/home'

const PAGE_SIZE = 500

async function fetchCollection<T>(endpoint: string, signal: AbortSignal, filters: Record<string, string | number | boolean> = {}): Promise<T[]> {
  try {
    const items: T[] = []
    for (let skip = 0; ; skip += PAGE_SIZE) {
      const response = await api.get<T[]>(endpoint, { signal, params: { ...filters, skip, limit: PAGE_SIZE } })
      items.push(...response.data)
      if (response.data.length < PAGE_SIZE) return items
    }
  } catch (error) {
    return translateError(error, 'No se pudo completar la consulta de datos.')
  }
}

function translateError(error: unknown, message: string): never {
  if (isAxiosError(error) && error.code === 'ERR_CANCELED') throw error
  throw new Error(message, { cause: error })
}

export async function fetchHomeData(signal: AbortSignal): Promise<HomeData> {
  try {
    const response = await api.get<UserProfile>('/auth/me', { signal })
    const user = response.data
    const [sessions, mesocycles] = await Promise.all([
      fetchCollection<WorkoutSession>('/workout-sessions/', signal),
      fetchCollection<Mesocycle>('/mesocycles/', signal, { user_id: user.id, status: 'ACTIVO' }),
    ])
    const ownedMesocycles = mesocycles.filter((mesocycle) => mesocycle.user_id === user.id)
    const weekGroups = await Promise.all(ownedMesocycles.map(async (mesocycle) => {
      const weeks = await fetchCollection<TrainingWeek>('/training-weeks/', signal, { mesocycle_id: mesocycle.id })
      return weeks.map((week) => ({ ...week, mesocycleName: mesocycle.name }))
    }))
    return { user, sessions, weeks: weekGroups.flat() }
  } catch (error) {
    return translateError(error, 'No se pudo cargar tu inicio. Comprueba la conexión e inténtalo de nuevo.')
  }
}

export async function fetchSearchWorkouts(signal: AbortSignal): Promise<Workout[]> {
  try {
    return await fetchCollection<Workout>('/workouts/', signal, { state: true })
  } catch (error) {
    return translateError(error, 'No se pudo cargar el catálogo de ejercicios.')
  }
}
