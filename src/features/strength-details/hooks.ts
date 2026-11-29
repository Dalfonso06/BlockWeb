import { useMutation } from '@tanstack/react-query'
import * as strengthDetailsApi from './api'
import type { StrengthActivityDetailCreate, StrengthSetCreate } from './types'

export function useCreateStrengthActivityDetail() {
  return useMutation({
    mutationFn: (payload: StrengthActivityDetailCreate) => strengthDetailsApi.createStrengthActivityDetail(payload),
  })
}

export function useCreateStrengthSet() {
  return useMutation({
    mutationFn: (payload: StrengthSetCreate) => strengthDetailsApi.createStrengthSet(payload),
  })
}
