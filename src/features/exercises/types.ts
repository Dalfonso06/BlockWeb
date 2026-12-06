import type { ExerciseCategory } from '@/types/enums'

export interface ExerciseCreate {
  name: string
  category: ExerciseCategory
  description?: string | null
}
