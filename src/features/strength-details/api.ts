import { request } from '@/api/client'
import type { StrengthActivityDetail, StrengthSet } from '@/types/models'
import type { StrengthActivityDetailCreate, StrengthSetCreate } from './types'

export function createStrengthActivityDetail(payload: StrengthActivityDetailCreate): Promise<StrengthActivityDetail> {
  return request<StrengthActivityDetail>('/strength-activity-details/', { method: 'POST', body: payload })
}

export function createStrengthSet(payload: StrengthSetCreate): Promise<StrengthSet> {
  return request<StrengthSet>('/strength-sets/', { method: 'POST', body: payload })
}
