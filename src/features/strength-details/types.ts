export interface StrengthActivityDetailCreate {
  activity_id: number
  exercise_id: number
  sequence: number
  notes?: string | null
}

export interface StrengthSetCreate {
  strength_exercise_id: number
  set_number: number
  reps?: number | null
  weight?: number | null
  is_warmup?: boolean
}
