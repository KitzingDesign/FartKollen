export type Sport = 'run' | 'ride'

export const RUN_TYPES = new Set(['Run', 'TrailRun', 'VirtualRun'])
export const RIDE_TYPES = new Set(['Ride', 'VirtualRide', 'GravelRide', 'MountainBikeRide', 'EBikeRide'])

// Runs and rides only — this app is about running (and now biking), not
// every sport Strava tracks.
export const TRACKED_TYPES = new Set([...RUN_TYPES, ...RIDE_TYPES])

export function sportForStravaType(type: string): Sport {
  return RIDE_TYPES.has(type) ? 'ride' : 'run'
}

export type StravaActivity = {
  id: number
  type: string
  name: string
  distance: number
  moving_time: number
  elapsed_time: number
  start_date: string
}

export function mapStravaActivityToRow(userId: string, activity: StravaActivity) {
  return {
    user_id: userId,
    strava_activity_id: activity.id,
    type: activity.type,
    sport: sportForStravaType(activity.type),
    name: activity.name,
    distance_m: activity.distance,
    moving_time_s: activity.moving_time,
    elapsed_time_s: activity.elapsed_time,
    avg_pace_s_per_km: activity.distance > 0 ? activity.moving_time / (activity.distance / 1000) : null,
    start_date: activity.start_date,
    raw_json: activity,
  }
}
