/**
 * Content for the hand-drawn journey page (/journey).
 * Formation coordinates are 0..1 along the pitch: x = own goal → opponent goal, y = touchline → touchline.
 */

export const JOURNEY_STEPS = [
  { id: 'kickoff', label: 'Kick-off' },
  { id: 'story', label: 'Our story' },
  { id: 'tactics', label: 'Tactics' },
  { id: 'squad', label: 'Squad' },
  { id: 'arena', label: 'Matchday' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'goal', label: 'Goal!' },
]

/* Shirt numbers in formation order: GK, back line, midfield, attack */
export const SHIRT_NUMBERS = [1, 2, 4, 5, 3, 6, 8, 10, 7, 9, 11]

export const FORMATIONS = {
  '4-3-3': {
    note: 'High press, wide wingers, full-backs overlap.',
    players: [
      [0.06, 0.5],
      [0.24, 0.14], [0.21, 0.38], [0.21, 0.62], [0.24, 0.86],
      [0.45, 0.28], [0.40, 0.5], [0.45, 0.72],
      [0.70, 0.18], [0.74, 0.5], [0.70, 0.82],
    ],
    runs: [[4, 0.62, 0.95], [8, 0.9, 0.3], [6, 0.6, 0.42]],
  },
  '4-4-2': {
    note: 'Two banks of four, two strikers stay on the shoulder.',
    players: [
      [0.06, 0.5],
      [0.22, 0.14], [0.20, 0.38], [0.20, 0.62], [0.22, 0.86],
      [0.44, 0.12], [0.42, 0.38], [0.42, 0.62], [0.44, 0.88],
      [0.68, 0.40], [0.70, 0.60],
    ],
    runs: [[5, 0.75, 0.1], [9, 0.88, 0.48], [10, 0.86, 0.7]],
  },
  '3-5-2': {
    note: 'Wing-backs give width, three centre-backs stay home.',
    players: [
      [0.06, 0.5],
      [0.21, 0.26], [0.19, 0.5], [0.21, 0.74],
      [0.46, 0.08], [0.40, 0.32], [0.36, 0.5], [0.40, 0.68], [0.46, 0.92],
      [0.69, 0.40], [0.71, 0.60],
    ],
    runs: [[4, 0.8, 0.1], [8, 0.8, 0.9], [6, 0.55, 0.5]],
  },
  '4-2-3-1': {
    note: 'Double pivot, a free No. 10 behind one striker.',
    players: [
      [0.06, 0.5],
      [0.23, 0.14], [0.20, 0.38], [0.20, 0.62], [0.23, 0.86],
      [0.36, 0.40], [0.36, 0.60],
      [0.55, 0.18], [0.54, 0.5], [0.55, 0.82],
      [0.74, 0.5],
    ],
    runs: [[8, 0.72, 0.36], [7, 0.82, 0.12], [10, 0.9, 0.56]],
  },
}

export const SQUAD = [
  { no: 1, name: 'Ivan Kovač', pos: 'GK', stats: { Reflex: 88, Distribution: 74, Command: 82 } },
  { no: 4, name: 'Samuel Okafor', pos: 'CB', stats: { Tackling: 90, Aerial: 86, Passing: 71 } },
  { no: 6, name: 'Hugo Lambert', pos: 'DM', stats: { Vision: 84, Stamina: 91, Tackling: 80 } },
  { no: 8, name: 'Mateo Rinaldi', pos: 'CM', stats: { Passing: 92, Vision: 89, Dribble: 78 } },
  { no: 10, name: 'Yusuf Demir', pos: 'AM', stats: { Dribble: 93, Finishing: 84, Vision: 88 } },
  { no: 9, name: 'Leo Castellano', pos: 'ST', stats: { Finishing: 94, Pace: 87, Aerial: 79 } },
]

/* tone: bar fill — red hatching by default, 'chalk' or 'cross' (cross-hatch) */
export const SEASON = [
  { label: 'Won', value: 24 },
  { label: 'Drawn', value: 8 },
  { label: 'Lost', value: 6, tone: 'chalk' },
  { label: 'Clean sheets', value: 17, tone: 'cross' },
]

export const FIXTURES = [
  { date: 'Sat 6 Dec', vs: 'Northgate Rovers', where: 'Home', time: '15:00' },
  { date: 'Wed 10 Dec', vs: 'Real Castilla', where: 'Away', time: '20:00' },
  { date: 'Sun 14 Dec', vs: 'Harbour City', where: 'Home', time: '17:30' },
]

export const TICKETS = [
  { name: 'Matchday', price: '£29', perks: ['Any home league game', 'North stand seat', 'Digital programme'] },
  { name: 'Season Pass', price: '£549', perks: ['All 19 home games', 'Priority cup tickets', 'Members lounge'], best: true },
  { name: 'Hospitality', price: '£149', perks: ['Pitch-side dining', 'Padded seat', 'Meet a legend'] },
]
