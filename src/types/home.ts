export type UserProfile = { id: number; name: string }
export type WorkoutSession = {
  id: number
  user_id: number
  week_id: number | null
  title: string | null
  session_date: string
  observation: string | null
  public: boolean
  status: 'ABIERTO' | 'CERRADO'
}
export type Workout = { id: number; name: string; description: string | null; type: 'DINAMICO' | 'ISOMETRICO'; public: boolean; state: boolean }
export type Mesocycle = { id: number; user_id: number; name: string; status: string }
export type TrainingWeek = { id: number; mesocycle_id: number; week_order: number; start_date: string; end_date: string }
export type CurrentWeek = TrainingWeek & { mesocycleName: string }
export type HomeData = { user: UserProfile; sessions: WorkoutSession[]; weeks: CurrentWeek[] }
