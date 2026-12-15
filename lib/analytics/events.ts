type EventName =
  | 'film_progress'
  | 'building_open'
  | 'floor_open'
  | 'room_open'
  | 'search_used'
  | 'time_of_day_changed'
  | 'compare_open'
  | 'quality_tier'
  | 'webgl_unsupported'
type Metric = { event: EventName; value: string | number }
let sink: ((m: Metric) => void) | undefined
export function consent(subscriber?: typeof sink) {
  sink = subscriber
}
export function track(event: EventName, value: Metric['value']) {
  sink?.({ event, value })
}
