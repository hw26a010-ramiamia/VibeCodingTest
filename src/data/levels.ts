/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CellType, LevelConfig } from '../types';

// F = Floor, W = Wall, C = Cake
const L1_GRID = [
  ['F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'W', 'F', 'W', 'F'],
  ['F', 'F', 'F', 'W', 'F', 'F', 'F'],
  ['W', 'W', 'F', 'W', 'W', 'F', 'W'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'W', 'W', 'W', 'F'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F'],
];

const L2_GRID = [
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'F', 'F', 'W', 'W', 'F'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['W', 'W', 'F', 'W', 'W', 'F', 'W', 'W'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'F', 'F', 'W', 'W', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'W', 'W', 'W', 'W', 'F'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
];

const L3_GRID = [
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'F', 'W', 'W', 'F', 'W', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'W', 'W', 'W', 'F', 'W', 'W', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['W', 'W', 'F', 'W', 'W', 'W', 'F', 'W'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'W', 'W', 'W', 'W', 'F'],
];

const L4_GRID = [
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'W', 'F', 'W', 'F', 'W', 'W', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'F', 'F', 'W', 'W', 'W', 'F', 'F', 'F'],
  ['W', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'W'],
  ['F', 'F', 'F', 'W', 'W', 'W', 'F', 'F', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'W', 'W', 'F', 'W', 'F', 'W', 'W', 'F'],
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
];

const L5_GRID = [
  ['F', 'F', 'F', 'F', 'F', 'F', 'F', 'F', 'F'],
  ['F', 'W', 'F', 'W', 'W', 'W', 'F', 'W', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'F', 'F', 'W', 'W', 'W', 'F', 'F', 'F'],
  ['W', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'W'],
  ['F', 'F', 'F', 'W', 'W', 'W', 'F', 'F', 'F'],
  ['F', 'W', 'F', 'F', 'F', 'F', 'F', 'W', 'F'],
  ['F', 'W', 'W', 'F', 'W', 'F', 'W', 'W', 'F'],
  ['F', 'F', 'F', 'W', 'F', 'W', 'F', 'F', 'F'],
];

function charToCellType(char: string): CellType {
  switch (char) {
    case 'W': return CellType.Wall;
    case 'C': return CellType.Cake;
    default: return CellType.Floor;
  }
}

function buildGrid(charGrid: string[][]): CellType[][] {
  return charGrid.map(row => row.map(charToCellType));
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'キャラメル基礎訓練',
    description: '熱で硬いキャラメル壁を溶かして、甘いトラップを作ろう！通りかかるアリをタイミング良くはめよう。',
    width: 7,
    height: 7,
    grid: buildGrid(L1_GRID),
    playerStart: { x: 3, y: 4 },
    cakePos: { x: 3, y: 6 },
    enemySpawnInterval: 6,
    enemySpawnLimit: 3,
    enemyTypes: ['ant'],
    initialEnemies: [
      { x: 3, y: 0, type: 'ant' }
    ],
    parTurns: 20
  },
  {
    id: 2,
    name: 'ダブル・チェック',
    description: '2つの進路からアリが迫ってきます！状況を見て的確にキャラメルを溶かしてブロック＆捕獲しましょう。',
    width: 8,
    height: 8,
    grid: buildGrid(L2_GRID),
    playerStart: { x: 3, y: 4 },
    cakePos: { x: 4, y: 7 },
    enemySpawnInterval: 5,
    enemySpawnLimit: 5,
    enemyTypes: ['ant', 'mouse'],
    initialEnemies: [
      { x: 1, y: 0, type: 'ant' },
      { x: 6, y: 0, type: 'ant' }
    ],
    parTurns: 30
  },
  {
    id: 3,
    name: '迷宮キャラメル・ラビリンス',
    description: '迷路のような複雑なマップ。アリとねずみが同時に攻めてきます。ねずみは移動速度(HP)が少し多いので注意！',
    width: 8,
    height: 8,
    grid: buildGrid(L3_GRID),
    playerStart: { x: 4, y: 4 },
    cakePos: { x: 6, y: 6 },
    enemySpawnInterval: 4,
    enemySpawnLimit: 7,
    enemyTypes: ['ant', 'mouse'],
    initialEnemies: [
      { x: 0, y: 0, type: 'mouse' },
      { x: 7, y: 0, type: 'ant' }
    ],
    parTurns: 40
  },
  {
    id: 4,
    name: 'キャンディ交差点',
    description: 'クッキー泥棒が出現！左右・中央あちこちからケーキに殺到します。巧みな動きでキャラメル壁のタイミングをコントロールしよう。',
    width: 9,
    height: 9,
    grid: buildGrid(L4_GRID),
    playerStart: { x: 4, y: 4 },
    cakePos: { x: 4, y: 8 },
    enemySpawnInterval: 5,
    enemySpawnLimit: 8,
    enemyTypes: ['ant', 'mouse', 'cookie'],
    initialEnemies: [
      { x: 0, y: 0, type: 'cookie' },
      { x: 8, y: 0, type: 'ant' },
      { x: 4, y: 0, type: 'mouse' }
    ],
    parTurns: 48
  },
  {
    id: 5,
    name: 'ロイヤル・パティスリー',
    description: '最終防衛線！全てのパティシエ技術を駆使して、数々の侵入者をキャラメルに沈めよう。キャラメルは時間が経つと再硬化します！',
    width: 9,
    height: 9,
    grid: buildGrid(L5_GRID),
    playerStart: { x: 4, y: 4 },
    cakePos: { x: 4, y: 8 },
    enemySpawnInterval: 4,
    enemySpawnLimit: 10,
    enemyTypes: ['ant', 'mouse', 'cookie'],
    initialEnemies: [
      { x: 0, y: 0, type: 'mouse' },
      { x: 8, y: 0, type: 'cookie' },
      { x: 4, y: 0, type: 'ant' }
    ],
    parTurns: 55
  }
];
