import type { WeightHistory as WeightRecord } from './tracking'
import type { WorkoutSession as SessionRecord, WorkoutSet as SetRecord } from './training'

export type WeightHistory = Omit<WeightRecord, 'weight_kg'> & { weight_kg: number }
export type WorkoutSession = Omit<SessionRecord, 'current_bodyweight_kg'> & { current_bodyweight_kg: number | null }

type DecimalSetField = 'added_weight_kg' | 'effective_weight_kg' | 'one_rm_kg' | 'one_rm_percentage' | 'volume_load'
export type WorkoutSet = Omit<SetRecord, DecimalSetField> & Record<DecimalSetField, number | null>
