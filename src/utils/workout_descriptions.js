// ─── workout_descriptions.js ──────────────────────────────────────────────────
// Specialized descriptions to clarify the physiological purpose of each 
// common exercise tracked by the AI Gym Workout platform.
// ──────────────────────────────────────────────────────────────────────────────

export const WORKOUT_DESCRIPTIONS = {
  'SQUATS': {
    title: 'Functional Leg Builder',
    short: 'The king of lower body exercises targets quads, glutes, and core for total functional strength.',
    benefits: ['Quadriceps Hypertrophy', 'Core Stabilization', 'Mobility Improvement']
  },
  'PUSH-UPS': {
    title: 'Upper Body Power',
    short: 'A foundational upper-body movement that builds explosive chest, shoulder, and tricep power.',
    benefits: ['Pectoral Development', 'Tricep Endurance', 'Skeletal Alignment']
  },
  'BICEP CURLS': {
    title: 'Isolated Arm Growth',
    short: 'Focuses on isolated arm hypertrophy to improve pulling strength and aesthetic definition.',
    benefits: ['Bicep Hypertrophy', 'Grip Strength', 'Joint Stability']
  }
}

export function getWorkoutInfo(type) {
  const normalizedType = type ? type.toUpperCase() : 'UNKNOWN'
  return WORKOUT_DESCRIPTIONS[normalizedType] || {
    title: 'General Movement',
    short: 'Consistent execution leads to greater stamina and muscular endurance.',
    benefits: ['General Fitness']
  }
}
