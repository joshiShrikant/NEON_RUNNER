import { VehicleType } from './types';

export const LANE_COUNT = 4;
// 360x640 resolution (9:16)
export const CANVAS_WIDTH = 360; 
export const CANVAS_HEIGHT = 640; 
export const LANE_WIDTH = CANVAS_WIDTH / LANE_COUNT; // 90px

export const PLAYER_SPEED_LATERAL = 0.2; 
export const BASE_GAME_SPEED = 0.6; // Slower start
export const MAX_GAME_SPEED = 1.5; // Max 30 KPH (1.5 * 20 = 30)

export const CAR_WIDTH = 48; // Slightly wider
export const CAR_HEIGHT = 84; // Slightly longer

export const COLORS = {
  road: '#0f172a', // Dark slate
  roadMarking: '#334155',
  player: '#00e5ff', // Bright Cyan (Default)
  enemy: [
    '#d946ef', // Fuchsia
    '#22c55e', // Green
    '#eab308', // Yellow
    '#f97316', // Orange
    '#8b5cf6', // Violet
    '#f43f5e', // Rose
    '#14b8a6', // Teal
    '#6366f1', // Indigo
  ],
  rock: '#64748b', // Lighter slate for visibility
  oil: '#020617', // Black
  grass: '#020617', 
  coin: '#fbbf24',
};

export const PLAYER_COLORS = [
  '#00e5ff', // Cyan
  '#ef4444', // Red
  '#22c55e', // Green
  '#eab308', // Yellow
  '#d946ef', // Pink
  '#ffffff', // White
  '#f97316', // Orange
  '#8b5cf6', // Violet
  '#14b8a6', // Teal
  '#94a3b8', // Silver
  '#fcd34d', // Gold
  '#000000', // Stealth Black
];

// Gemini Prompts
export const PROMPTS = {
  START: "You are a sci-fi racing pit chief. The race is starting. Give a very short, intense, 1-sentence command to start the engines.",
  CRASH: "You are a sci-fi racing pit chief. The driver just crashed. Give a 1-sentence snarky or concerned comment about the damage.",
  HIGHSCORE: "You are a sci-fi racing pit chief. The driver just hit a new distance record. Give a 1-sentence excited cheer.",
  TRAFFIC: "You are a sci-fi racing pit chief. The traffic is getting heavy. Give a 1-sentence warning to watch the lanes.",
  SHOP: "You are a sci-fi racing pit chief. The driver just bought a new vehicle. Give a 1-sentence compliment on the new ride.",
};

export const VEHICLE_PRICES: Record<VehicleType, number> = {
  [VehicleType.CAR]: 0,
  [VehicleType.TRUCK]: 300,
  [VehicleType.JEEP]: 200,
  [VehicleType.BUS]: 400,
  [VehicleType.SPORTS]: 500,
  [VehicleType.TAXI]: 100,
  [VehicleType.POLICE]: 150,
  [VehicleType.AMBULANCE]: 150,
};