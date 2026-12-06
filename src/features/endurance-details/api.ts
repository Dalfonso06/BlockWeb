import { request } from '@/api/client'
import type { EnduranceActivityDetail } from '@/types/models'
import type { EnduranceActivityDetailSet } from './types'

export function setEnduranceActivityDetail(
  activityId: number,
  payload: EnduranceActivityDetailSet,
): Promise<EnduranceActivityDetail> {
  return request<EnduranceActivityDetail>(`/endurance-activity-details/${activityId}`, {
    method: 'PUT',
    body: payload,
  })
}
