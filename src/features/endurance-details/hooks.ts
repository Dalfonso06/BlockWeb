import { useMutation } from '@tanstack/react-query'
import * as enduranceDetailsApi from './api'
import type { EnduranceActivityDetailSet } from './types'

export function useSetEnduranceActivityDetail() {
  return useMutation({
    mutationFn: ({ activityId, payload }: { activityId: number; payload: EnduranceActivityDetailSet }) =>
      enduranceDetailsApi.setEnduranceActivityDetail(activityId, payload),
  })
}
