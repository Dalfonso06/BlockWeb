import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as exercisesApi from './api'
import type { ExerciseCreate } from './types'

export const exerciseKeys = {
  all: ['exercises'] as const,
}

export function useExercises() {
  return useQuery({
    queryKey: exerciseKeys.all,
    queryFn: exercisesApi.listExercises,
  })
}

export function useCreateExercise() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: ExerciseCreate) => exercisesApi.createExercise(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: exerciseKeys.all }),
  })
}
