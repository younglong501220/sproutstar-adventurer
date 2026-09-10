export type Facing = 'left' | 'right';

export type MonsterType = 'slime' | 'mushroom' | 'pig' | 'wraith' | 'golem' | 'boss_slime';

export interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
  isMainGround?: boolean;
}

export interface Player {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  speed: number;
  jumpPower: number;
  grounded: boolean;
  facing: Facing;
  isAttacking: boolean;
  attackTimer: number;
  attackCooldown: number;
  invulnerableTimer: number;
  walkFrame: number;
  walkCycle: number;
  
  // Stats
  level: number;
  hp: number;
  maxHp: number;
  exp: number;
  maxExp: number;
  mesos: number;
  minAtk: number;
  maxAtk: number;
  potions: number;
  critRate: number;

  // Equipment Special Rewards
  hasSpecialGear: boolean;
  specialGearName?: string;
}

export interface Monster {
  id: number;
  type: MonsterType;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  grounded: boolean;
  facing: Facing;
  hp: number;
  maxHp: number;
  expReward: number;
  jumpCooldown: number;
  jumpAnim: number;
  hurtTimer: number;
  name: string;

  // AI & Action state
  actionTimer?: number;
  actionState?: 'idle' | 'charging' | 'dashing' | 'slamming' | 'casting' | 'stomping';
  chargeDirection?: Facing;
  isPhase2?: boolean;
}

export interface Projectile {
  id: number;
  type: 'dark_orb' | 'shockwave' | 'falling_rock';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  w?: number;
  h?: number;
  damage: number;
  life: number;
  maxLife: number;
  fromMonster: boolean;
  warningTimer?: number; // for falling rock warning indicator on ground
  groundY?: number;
}

export interface DropItem {
  id: number;
  type: 'meso' | 'potion' | 'big_meso' | 'special_gear';
  x: number;
  y: number;
  w: number;
  h: number;
  vy: number;
  vx: number;
  value: number;
  gearName?: string;
  bounceCount: number;
  lifeTime: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  strokeColor?: string;
  alpha: number;
  vy: number;
  scale?: number;
  isCrit?: boolean;
  isLevelUp?: boolean;
}

export interface VisualEffect {
  id: number;
  type: 'slash' | 'hit_spark' | 'level_up' | 'death_poof' | 'potion_sparkle' | 'boss_roar' | 'ground_crack' | 'gear_shine';
  x: number;
  y: number;
  facing?: Facing;
  timer: number;
  maxTimer: number;
  size?: number;
}

export interface GameStats {
  slimesKilled: number;
  mushroomsKilled: number;
  pigsKilled: number;
  wraithsKilled: number;
  golemsKilled: number;
  bossesKilled: number;
  totalDamageDealt: number;
  totalMesosEarned: number;
  hasSpecialGear: boolean;
}
