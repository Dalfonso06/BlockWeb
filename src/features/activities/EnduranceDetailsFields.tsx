export interface EnduranceFormFields {
  distance: string
  showMoreFields: boolean
  elevationGain: string
  averagePower: string
  maxPower: string
  averageCadence: string
}

export function emptyEnduranceFields(): EnduranceFormFields {
  return {
    distance: '',
    showMoreFields: false,
    elevationGain: '',
    averagePower: '',
    maxPower: '',
    averageCadence: '',
  }
}

interface EnduranceDetailsFieldsProps {
  fields: EnduranceFormFields
  onChange: (patch: Partial<EnduranceFormFields>) => void
  unitLabel: string
}

export function EnduranceDetailsFields({ fields, onChange, unitLabel }: EnduranceDetailsFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="activity-distance" className="text-sm">
          Distance ({unitLabel})
        </label>
        <input
          id="activity-distance"
          type="number"
          min="0"
          step="0.01"
          value={fields.distance}
          onChange={(e) => onChange({ distance: e.target.value })}
          className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
        />
      </div>

      <button
        type="button"
        onClick={() => onChange({ showMoreFields: !fields.showMoreFields })}
        className="text-sm text-accent hover:underline dark:text-accent-dark"
      >
        {fields.showMoreFields ? 'Hide extra fields' : 'More fields'}
      </button>

      {fields.showMoreFields && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="activity-elevation" className="text-sm">
              Elevation gain (m)
            </label>
            <input
              id="activity-elevation"
              type="number"
              min="0"
              value={fields.elevationGain}
              onChange={(e) => onChange({ elevationGain: e.target.value })}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="activity-avg-power" className="text-sm">
              Avg power (W)
            </label>
            <input
              id="activity-avg-power"
              type="number"
              min="0"
              value={fields.averagePower}
              onChange={(e) => onChange({ averagePower: e.target.value })}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="activity-max-power" className="text-sm">
              Max power (W)
            </label>
            <input
              id="activity-max-power"
              type="number"
              min="0"
              value={fields.maxPower}
              onChange={(e) => onChange({ maxPower: e.target.value })}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="activity-avg-cadence" className="text-sm">
              Avg cadence
            </label>
            <input
              id="activity-avg-cadence"
              type="number"
              min="0"
              value={fields.averageCadence}
              onChange={(e) => onChange({ averageCadence: e.target.value })}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>
        </div>
      )}
    </div>
  )
}
