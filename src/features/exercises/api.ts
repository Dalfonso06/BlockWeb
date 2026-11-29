import { request } from '@/api/client'
import type { Exercise } from '@/types/models'
import type { ExerciseCreate } from './types'

export function listExercises(): Promise<Exercise[]> {
  return request<Exercise[]>('/exercises/')
}

export function createExercise(payload: ExerciseCreate): Promise<Exercise> {
  return request<Exercise>('/exercises/', { method: 'POST', body: payload })
}
