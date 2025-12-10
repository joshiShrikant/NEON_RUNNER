
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum EntityType {
  PLAYER = 'PLAYER',
  ENEMY_CAR = 'ENEMY_CAR',
  OBSTACLE_ROCK = 'OBSTACLE_ROCK',
  OBSTACLE_OIL = 'OBSTACLE_OIL',
  COIN = 'COIN',
}

export enum VehicleType {
  CAR = 'CAR',
  TRUCK = 'TRUCK',
  JEEP = 'JEEP',
  BUS = 'BUS',
  SPORTS = 'SPORTS',
  TAXI = 'TAXI',
  POLICE = 'POLICE',
  AMBULANCE = 'AMBULANCE',
}

export interface Entity {
  id: string;
  type: EntityType;
  vehicleType?: VehicleType;
  x: number; // Lane index (0-3) or float for smooth movement
  y: number; // Vertical position (0-100 where 100 is bottom)
  speed: number;
  lane: number;
  color?: string;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface GameStats {
  score: number;
  distance: number;
  speed: number;
  highScore: number;
}

export interface PitCrewMessage {
  id: string;
  text: string;
  mood: 'neutral' | 'hype' | 'warning' | 'critical';
  timestamp: number;
}
