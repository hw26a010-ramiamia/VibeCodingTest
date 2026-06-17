/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum CellType {
  Floor = 'floor',
  Wall = 'wall',         // Hard Rock Caramel
  Melted = 'melted',     // Bubbling Sticky Caramel (Enemy gets trapped!)
  Cake = 'cake',         // The Sweet Cake we are protecting
}

export interface GridCell {
  x: number;
  y: number;
  type: CellType;
  turnsSpentMelted?: number; // How many turns it has been melted
  maxMeltedTurns?: number;   // Total turns it stays melted (e.g. 4)
}

export interface Player {
  x: number;
  y: number;
  lives: number;
  meltCooldown: number; // 0 if ready
}

export interface Enemy {
  id: string;
  name: string;
  type: 'ant' | 'mouse' | 'cookie';
  x: number;
  y: number;
  maxHp: number;
  hp: number;
  isStuck: boolean;
  stuckTurnsLeft: number;
  color: string;
}

export interface LevelConfig {
  id: number;
  name: string;
  description: string;
  width: number;
  height: number;
  grid: CellType[][]; // static map layout
  playerStart: { x: number; y: number };
  cakePos: { x: number; y: number };
  enemySpawnInterval: number; // turns between spawns
  enemySpawnLimit: number;    // total enemies to spawn in this level
  enemyTypes: Array<'ant' | 'mouse' | 'cookie'>;
  initialEnemies: Array<{ x: number; y: number; type: 'ant' | 'mouse' | 'cookie' }>;
  parTurns: number; // gold standard turns
}

export type GameStatus = 'title' | 'playing' | 'level_intro' | 'victory' | 'gameover' | 'complete';
