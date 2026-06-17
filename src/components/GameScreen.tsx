/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  Heart, Sparkles, Undo, Play, HelpCircle, Trophy,
  ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  Flame, RotateCcw, Volume2, VolumeX, Shield, Timer, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CellType, GridCell, Player, Enemy, LevelConfig, GameStatus } from '../types';
import { getNextPathStep } from '../utils/pathfinding';
import { audio } from '../utils/audio';

interface GameScreenProps {
  levels: LevelConfig[];
  currentLevelIndex: number;
  onLevelSelect: (index: number) => void;
  onShowManual: () => void;
}

export default function GameScreen({
  levels,
  currentLevelIndex,
  onLevelSelect,
  onShowManual
}: GameScreenProps) {
  const level = levels[currentLevelIndex];

  // --- Game states ---
  const [grid, setGrid] = useState<GridCell[][]>([]);
  const [player, setPlayer] = useState<Player>({ x: 0, y: 0, lives: 3, meltCooldown: 0 });
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [cakeHp, setCakeHp] = useState<number>(3);
  const [spawnedCount, setSpawnedCount] = useState<number>(0);
  const [defeatedCount, setDefeatedCount] = useState<number>(0);
  const [turns, setTurns] = useState<number>(0);
  const [spentMeltCount, setSpentMeltCount] = useState<number>(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>('level_intro');
  const [turnsSinceLastSpawn, setTurnsSinceLastSpawn] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [actionLog, setActionLog] = useState<string[]>(['パティシエ見習い、配置につきました！']);

  // Log helper
  const addLog = useCallback((msg: string) => {
    setActionLog(prev => [msg, ...prev.slice(0, 5)]);
  }, []);

  // --- Initialize Level ---
  const initLevel = useCallback(() => {
    // 1. Build initial grid
    const initialGrid = level.grid.map((row, y) =>
      row.map((cellType, x) => ({
        x,
        y,
        type: x === level.cakePos.x && y === level.cakePos.y ? CellType.Cake : cellType,
        turnsSpentMelted: 0,
        maxMeltedTurns: 4 // It hardens after 4 turns
      }))
    );

    setGrid(initialGrid);

    // 2. Setup Player
    setPlayer({
      x: level.playerStart.x,
      y: level.playerStart.y,
      lives: 3,
      meltCooldown: 0
    });

    // 3. Setup Enemies
    const initialEnemiesList: Enemy[] = level.initialEnemies.map((e, idx) => ({
      id: `init-${idx}`,
      name: getRandomEnemyName(e.type),
      type: e.type,
      x: e.x,
      y: e.y,
      maxHp: e.type === 'mouse' ? 2 : 1,
      hp: e.type === 'mouse' ? 2 : 1,
      isStuck: false,
      stuckTurnsLeft: 0,
      color: getEnemyColor(e.type)
    }));

    setEnemies(initialEnemiesList);
    setCakeHp(3);
    setSpawnedCount(level.initialEnemies.length);
    setDefeatedCount(0);
    setTurns(0);
    setSpentMeltCount(0);
    setTurnsSinceLastSpawn(0);
    setGameStatus('level_intro');
    setActionLog(['キャラメルの結晶を熱して溶かす準備をしよう！']);
  }, [level]);

  // Handle Level loading
  useEffect(() => {
    initLevel();
  }, [currentLevelIndex, initLevel]);

  // Toggle Sound Utility
  const toggleSound = () => {
    const isEnabled = !soundEnabled;
    setSoundEnabled(isEnabled);
    audio.enabled = isEnabled;
    if (isEnabled) {
      audio.playMove();
    }
  };

  // Helper generators
  function getRandomEnemyName(type: 'ant' | 'mouse' | 'cookie'): string {
    const ants = ['はたらきアリ', 'チビクロアリ', 'ぐんたいアリ', 'スイーツハンター'];
    const mice = ['いたずらネズミ', 'クイックマウス', 'キャラメルかじり虫'];
    const cookies = ['クッキーモンスター', 'さくさく食いしん坊', 'どろぼう焼き菓子'];

    const pool = type === 'ant' ? ants : type === 'mouse' ? mice : cookies;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function getEnemyColor(type: 'ant' | 'mouse' | 'cookie'): string {
    switch (type) {
      case 'ant': return '#451a03'; // deep dark brown
      case 'mouse': return '#64748b'; // slate grey
      case 'cookie': return '#b45309'; // cookie golden amber
    }
  }

  // --- Main Turn Loop ---
  const advanceTurn = useCallback((
    action: { type: 'move'; x: number; y: number } | { type: 'melt'; x: number; y: number }
  ) => {
    if (gameStatus !== 'playing') return;

    let nextPlayer = { ...player };
    let nextGrid = grid.map(row => row.map(cell => ({ ...cell })));
    let nextEnemies = enemies.map(e => ({ ...e }));
    let nextCakeHp = cakeHp;
    let nextSpawnedCount = spawnedCount;
    let nextDefeatedCount = defeatedCount;
    let nextTurnsSinceLastSpawn = turnsSinceLastSpawn;
    let nextTurns = turns + 1;

    // 1. Apply Player Action
    if (action.type === 'move') {
      nextPlayer.x = action.x;
      nextPlayer.y = action.y;
      addLog(`👣 座標 (${action.x}, ${action.y}) へ1歩歩いた`);
      audio.playMove();
    } else if (action.type === 'melt') {
      nextGrid[action.y][action.x] = {
        ...nextGrid[action.y][action.x],
        type: CellType.Melted,
        turnsSpentMelted: 0
      };
      setSpentMeltCount(prev => prev + 1);
      addLog(`🔥 隣のキャラメル（${action.x}, ${action.y}）をバーナーで溶かした！`);
      audio.playMelt();
    }

    // 2. Melted blocks cooldown & solidify
    nextGrid = nextGrid.map(row =>
      row.map(cell => {
        if (cell.type === CellType.Melted) {
          const nextSpent = (cell.turnsSpentMelted ?? 0) + 1;
          if (nextSpent >= 4) {
            // Time to solidify back to wall!
            return {
              ...cell,
              type: CellType.Wall,
              turnsSpentMelted: 0
            };
          }
          return {
            ...cell,
            turnsSpentMelted: nextSpent
          };
        }
        return cell;
      })
    );

    // 3. Keep track of defeated/trapped enemies through solidifying
    const enemiesAfterSolidify = nextEnemies.map(enemy => {
      const cellAtPos = nextGrid[enemy.y]?.[enemy.x];
      if (cellAtPos && cellAtPos.type === CellType.Wall) {
        nextDefeatedCount += 1;
        addLog(`✨ 【${enemy.name}】が再結晶した糖壁に完全封印された！`);
        audio.playVictory();
        return null; // Defeated!
      }
      return enemy;
    }).filter(Boolean) as Enemy[];

    // 4. Move active enemies
    const enemiesAfterMovement = enemiesAfterSolidify.map(enemy => {
      const cellUnderEnemy = nextGrid[enemy.y]?.[enemy.x];
      const currentlyOnMelted = cellUnderEnemy?.type === CellType.Melted;

      // If they were already stuck or just became stuck, let's process
      if (currentlyOnMelted) {
        if (!enemy.isStuck) {
          addLog(`🍯 ${enemy.name}が粘着キャラメルに足をとられた！`);
          audio.playTrapSplat();
          return { ...enemy, isStuck: true };
        }
        // Staying stuck
        return { ...enemy, isStuck: true };
      }

      // Compute path to the cake using next pathfind on the UPDATED grid
      const nextStep = getNextPathStep(
        { x: enemy.x, y: enemy.y },
        level.cakePos,
        nextGrid,
        level.width,
        level.height
      );

      if (nextStep) {
        // Did they reach target?
        if (nextStep.x === level.cakePos.x && nextStep.y === level.cakePos.y) {
          nextCakeHp -= 1;
          audio.playError();
          addLog(`⚠️ 侵入者【${enemy.name}】がケーキをかじった！(ケーキ耐久値 -1)`);
          return null; // Disappears!
        }

        // Did they enter melted trap?
        const destCell = nextGrid[nextStep.y]?.[nextStep.x];
        const enteredMelted = destCell?.type === CellType.Melted;

        if (enteredMelted) {
          audio.playTrapSplat();
          addLog(`🍯 突進した${enemy.name}が熱いキャラメルトラップに吸い込まれた！`);
          return {
            ...enemy,
            x: nextStep.x,
            y: nextStep.y,
            isStuck: true
          };
        }

        // Move standard floor
        return {
          ...enemy,
          x: nextStep.x,
          y: nextStep.y,
          isStuck: false
        };
      }

      return enemy;
    }).filter(Boolean) as Enemy[];

    // 5. Enemy Spawning logic
    let nextTurnsSinceLastSpawnVal = nextTurnsSinceLastSpawn + 1;
    let finalEnemiesList = [...enemiesAfterMovement];

    if (nextTurnsSinceLastSpawnVal >= level.enemySpawnInterval && nextSpawnedCount < level.enemySpawnLimit) {
      const validSpawnXCoordinates = [];
      for (let tx = 0; tx < level.width; tx++) {
        if (nextGrid[0] && nextGrid[0][tx].type === CellType.Floor) {
          validSpawnXCoordinates.push(tx);
        }
      }

      if (validSpawnXCoordinates.length > 0) {
        const spawnX = validSpawnXCoordinates[Math.floor(Math.random() * validSpawnXCoordinates.length)];
        const randomType = level.enemyTypes[Math.floor(Math.random() * level.enemyTypes.length)];
        
        nextSpawnedCount += 1;
        nextTurnsSinceLastSpawnVal = 0;

        const spawnedEnemy: Enemy = {
          id: `spawn-${nextSpawnedCount}-${Date.now()}`,
          name: getRandomEnemyName(randomType),
          type: randomType,
          x: spawnX,
          y: 0,
          maxHp: randomType === 'mouse' ? 2 : 1,
          hp: randomType === 'mouse' ? 2 : 1,
          isStuck: false,
          stuckTurnsLeft: 0,
          color: getEnemyColor(randomType)
        };

        finalEnemiesList.push(spawnedEnemy);
        addLog(`🐜 甘い匂いにつられて【${spawnedEnemy.name}】が出現！`);
      }
    }

    // 6. Update all state values safely in one batch
    setPlayer(nextPlayer);
    setGrid(nextGrid);
    setEnemies(finalEnemiesList);
    setCakeHp(nextCakeHp);
    setSpawnedCount(nextSpawnedCount);
    setDefeatedCount(nextDefeatedCount);
    setTurnsSinceLastSpawn(nextTurnsSinceLastSpawnVal);
    setTurns(nextTurns);

    // 7. Check Game over/victory states
    if (nextCakeHp <= 0) {
      setGameStatus('gameover');
      audio.playDefeat();
      addLog('💔 ケーキが食い尽くされてしまいました…パズル失敗です。');
    } else if (finalEnemiesList.length === 0 && nextSpawnedCount >= level.enemySpawnLimit) {
      setGameStatus('victory');
      audio.playVictory();
      addLog('👑 侵入者を全て撃退しました！美しき防衛大勝利！');
    }

  }, [gameStatus, level, grid, player, enemies, cakeHp, spawnedCount, defeatedCount, turnsSinceLastSpawn, turns, addLog]);

  // --- Keyboard input bindings ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== 'playing') return;

      let dx = 0;
      let dy = 0;
      let keyRecognized = false;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          dy = -1;
          keyRecognized = true;
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          dy = 1;
          keyRecognized = true;
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          dx = -1;
          keyRecognized = true;
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          dx = 1;
          keyRecognized = true;
          break;
      }

      if (keyRecognized) {
        e.preventDefault(); // Stop window scrolling
        
        // Attempt player movement in coordinates
        const targetX = player.x + dx;
        const targetY = player.y + dy;

        // Check if target is inside boundary and is Floor or Melted or Cake
        if (
          targetX >= 0 &&
          targetX < level.width &&
          targetY >= 0 &&
          targetY < level.height
        ) {
          const targetCell = grid[targetY]?.[targetX];
          if (targetCell) {
            if (targetCell.type === CellType.Wall) {
              // If it's a Wall, explain to the user they can melt it!
              addLog('💡 目の前に硬い壁があります！タップして溶かしてトラップにできますよ。');
              audio.playError();
            } else {
              // Normal move
              advanceTurn({ type: 'move', x: targetX, y: targetY });
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [gameStatus, player, grid, level, advanceTurn, addLog]);

  // --- Handlers for User interaction ---

  // Check if a cell is adjacent to the player
  const isAdjacentToPlayer = (x: number, y: number): boolean => {
    const distX = Math.abs(player.x - x);
    const distY = Math.abs(player.y - y);
    return (distX === 1 && distY === 0) || (distX === 0 && distY === 1);
  };

  // Click on a tile
  const handleTileClick = (x: number, y: number) => {
    if (gameStatus !== 'playing') return;

    const cell = grid[y]?.[x];
    if (!cell) return;

    // Melt caramel wall action
    if (cell.type === CellType.Wall) {
      if (isAdjacentToPlayer(x, y)) {
        // We are adjacent! Melt it!
        advanceTurn({ type: 'melt', x, y });
      } else {
        addLog('❌ 離れすぎていて熱が届きません！キャラメルを溶かすには隣のマスに行ってください。');
        audio.playError();
      }
    } else {
      // Trying to move by clicking adjacent floor tile
      if (isAdjacentToPlayer(x, y) && cell.type !== CellType.Wall) {
        advanceTurn({ type: 'move', x, y });
      }
    }
  };

  const handleStartPlaying = () => {
    setGameStatus('playing');
    audio.playMove();
  };

  // --- Helper to calculate predictions for each active enemy ---
  const enemyPredictions = enemies.map(enemy => {
    if (enemy.isStuck) {
      return { x: enemy.x, y: enemy.y, name: enemy.name, type: enemy.type };
    }
    const step = getNextPathStep(
      { x: enemy.x, y: enemy.y },
      level.cakePos,
      grid,
      level.width,
      level.height
    );
    return step ? { x: step.x, y: step.y, name: enemy.name, type: enemy.type } : null;
  }).filter(Boolean) as Array<{ x: number; y: number; name: string; type: 'ant' | 'mouse' | 'cookie' }>;

  return (
    <div id="game_stage" className="flex flex-col w-full max-w-4xl mx-auto gap-4 px-4 py-1 select-none flex-1 justify-between">
      {/* 1. Header Toolbar with top-right small stats integrated */}
      <div className="flex flex-wrap items-center justify-between bg-amber-900/90 text-amber-50 px-4 py-2 rounded-2xl border border-amber-800 shadow-md shrink-0 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-amber-500 rounded-xl flex items-center justify-center border border-amber-300 shadow">
            <Flame className="w-5 h-5 text-amber-50 fill-amber-50" />
          </div>
          <div>
            <span className="text-[10px] text-amber-300 leading-none block">Level {level.id}</span>
            <h1 className="font-sans font-bold text-sm leading-tight text-amber-50">{level.name}</h1>
          </div>
        </div>

        {/* Level fast navigation */}
        <div className="flex items-center gap-1.5 bg-amber-950/40 p-1 rounded-lg">
          {levels.map((lvl, index) => (
            <button
              id={`lvl-btn-${lvl.id}`}
              key={lvl.id}
              onClick={() => onLevelSelect(index)}
              className={`w-6 h-6 rounded font-bold text-[10px] transition cursor-pointer flex items-center justify-center ${
                currentLevelIndex === index
                  ? 'bg-amber-400 text-amber-950 font-extrabold scale-105 shadow-xs'
                  : 'bg-amber-800/60 text-amber-200 hover:bg-amber-700'
              }`}
            >
              {lvl.id}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          <button
            id="sound-toggle-btn"
            onClick={toggleSound}
            className="p-1 px-2 bg-amber-800 hover:bg-amber-700 text-amber-200 rounded-lg transition cursor-pointer"
            title="音声を切り替え"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          <button
            id="manual-help-btn"
            onClick={onShowManual}
            className="p-1 px-2.5 bg-amber-800 hover:bg-amber-700 text-amber-200 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
          >
            <HelpCircle className="w-3.5 h-3.5 text-yellow-300" /> レシピ本
          </button>
          <button
            id="reset-current-lvl-btn"
            onClick={initLevel}
            className="p-1 px-2.5 bg-red-800/80 hover:bg-red-700 text-red-100 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> やり直す
          </button>
        </div>

        {/* Top-Right Mini Stats Panel (Requested!) */}
        <div className="flex flex-wrap items-center gap-3 bg-amber-950/50 px-3 py-1 rounded-xl border border-amber-800/60 text-[11px] font-sans ml-auto">
          {/* Hearts HP */}
          <div className="flex items-center gap-1">
            <span className="text-amber-300 font-semibold">ケーキ:</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={i < cakeHp ? { scale: [1, 1.15, 1] } : { scale: 0.8, opacity: 0.3 }}
                  transition={{ duration: 0.3 }}
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${i < cakeHp ? 'text-rose-500 fill-rose-500' : 'text-amber-200'}`}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          <div className="h-3 w-px bg-amber-800/60 hidden sm:block" />

          {/* Turns */}
          <div className="flex items-center gap-1">
            <Timer className="w-3 h-3 text-amber-300" />
            <span className="text-amber-300">経過:</span>
            <span className="font-bold text-amber-50">{turns}T</span>
            <span className="text-amber-400">/</span>
            <span className="text-amber-300">目標:</span>
            <span className="font-bold text-yellow-300">{level.parTurns}T内</span>
          </div>

          <div className="h-3 w-px bg-amber-800/60 hidden sm:block" />

          {/* Wave State */}
          <div className="flex items-center gap-1">
            <span className="text-amber-300">防衛:</span>
            <span className="font-bold text-amber-100">{spawnedCount}/{level.enemySpawnLimit}</span>
            <span className="text-[9px] text-yellow-300 bg-amber-950/70 px-1 py-0.5 rounded ml-1">撃退: {defeatedCount}</span>
          </div>
        </div>
      </div>

      {/* 2. Main Central Area (Entire Grid Screen Perfectly Centered) */}
      <div className="flex-1 flex flex-col items-center justify-center bg-amber-100/30 rounded-3xl p-3 md:p-4 border border-amber-200/50 shadow-inner relative min-h-[360px] max-h-[500px]">
        <div className="relative flex justify-center items-center w-full h-full max-w-lg">
          <AnimatePresence mode="wait">
            {/* Intro Screen Overlay */}
            {gameStatus === 'level_intro' && (
              <motion.div
                id="level-intro-screen"
                key="intro"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 bg-amber-950/85 rounded-2xl z-20 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xs text-amber-50"
              >
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="w-14 h-14 bg-amber-400 rounded-full flex items-center justify-center border-4 border-amber-200"
                >
                  <Flame className="w-8 h-8 text-amber-950 fill-amber-950" />
                </motion.div>
                <h3 className="text-amber-300 font-bold font-mono tracking-widest text-[10px] mt-2 uppercase">
                  Level {level.id}
                </h3>
                <h2 className="text-xl font-sans font-bold text-white mt-0.5 mb-2">
                  {level.name}
                </h2>
                <p className="max-w-xs text-xs text-yellow-100 mb-4 font-sans">
                  {level.description}
                </p>
                <button
                  id="start-lvl-btn"
                  onClick={handleStartPlaying}
                  className="px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-amber-950 font-sans font-bold rounded-xl shadow-md border-2 border-amber-300 active:scale-95 transition cursor-pointer flex items-center gap-1.5 text-xs"
                >
                  <Play className="w-4 h-4 fill-current" /> キッチン作戦開始！
                </button>
              </motion.div>
            )}

            {/* Game Over Screen */}
            {gameStatus === 'gameover' && (
              <motion.div
                id="game-over-screen"
                key="gameover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute inset-0 bg-red-950/90 rounded-2xl z-20 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xs text-red-50"
              >
                <div className="w-14 h-14 bg-red-500 rounded-full flex items-center justify-center border-4 border-red-300 mb-2 shadow">
                  <span className="text-2xl">💔</span>
                </div>
                <h2 className="text-xl font-sans font-bold text-white mb-2">
                  ケーキが食べられてしまった！
                </h2>
                <p className="max-w-xs text-xs text-red-200 mb-4 font-sans leading-relaxed">
                  アリやネズミたちの甘いものへの執着に負けてしまいました…
                  キャラメル壁を溶かす方向とタイミングを工夫してみましょう！
                </p>
                <button
                  id="retry-lvl-btn"
                  onClick={initLevel}
                  className="px-6 py-2.5 bg-yellow-500 hover:bg-yellow-400 text-amber-950 font-sans font-bold rounded-xl shadow-md active:scale-95 transition cursor-pointer flex items-center gap-1.5 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-amber-950" /> もう一度挑戦する
                </button>
              </motion.div>
            )}

            {/* Victory Screen */}
            {gameStatus === 'victory' && (
              <motion.div
                id="victory-screen"
                key="victory"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-gradient-to-b from-amber-900/95 to-yellow-900/95 rounded-2xl z-20 flex flex-col items-center justify-center text-center p-6 backdrop-blur-xs text-amber-50"
              >
                <motion.div
                  animate={{ scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] }}
                  transition={{ repeat: Infinity, duration: 2.5 }}
                  className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-yellow-200 mb-2 shadow"
                >
                  <Trophy className="w-10 h-10 text-amber-950 fill-yellow-950" />
                </motion.div>
                <h2 className="text-xl font-sans font-bold text-white mb-0.5">
                  レシピ、パーフェクト防衛！
                </h2>
                <p className="text-amber-300 font-mono text-[10px] uppercase tracking-widest mb-3">
                  🎉 LEVEL CLEARED 🎉
                </p>
                
                {/* Score breakdown card */}
                <div className="bg-amber-950/60 rounded-xl px-4 py-2 border border-amber-700/60 max-w-sm w-full mb-4 text-xs flex flex-col gap-1.5 font-sans">
                  <div className="flex justify-between border-b border-amber-850 pb-1">
                    <span className="text-amber-300">防衛レコード:</span>
                    <span className="font-bold text-white">{turns}ターン</span>
                  </div>
                  <div className="flex justify-between border-b border-amber-850 pb-1">
                    <span className="text-amber-300">金メダル設定ターン:</span>
                    <span className="font-bold text-white">{level.parTurns}ターン内</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-amber-300">評価ランク:</span>
                    <span className="font-bold text-yellow-300 flex items-center gap-1">
                      {turns <= level.parTurns ? (
                        <>🥇 ロイヤル・シェフ級</>
                      ) : (
                        <>🥈 スイーツ見習い級</>
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 justify-center text-xs">
                  <button
                    id="replay-lvl-btn"
                    onClick={initLevel}
                    className="px-4 py-2 bg-amber-800 hover:bg-amber-700 text-amber-50 border border-amber-600 font-sans font-bold rounded-lg transition cursor-pointer"
                  >
                    リプレイ
                  </button>
                  {currentLevelIndex < levels.length - 1 ? (
                    <button
                      id="next-lvl-btn"
                      onClick={() => onLevelSelect(currentLevelIndex + 1)}
                      className="px-6 py-2 bg-yellow-400 hover:bg-yellow-300 text-amber-950 font-sans font-bold rounded-lg shadow active:scale-95 transition cursor-pointer flex items-center gap-1"
                    >
                      次のレベルへ <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <div className="text-yellow-400 text-xs font-bold flex items-center gap-1.5 py-1.5">
                      🌟 全てのキッチンを守りきった！
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* --- GRID RENDERER (Centered & Compact) --- */}
          <div
            id="grid-renderer"
            className="grid gap-0.5 bg-amber-950/15 p-1.5 rounded-2xl border-2 border-amber-900/10 mx-auto"
            style={{
              gridTemplateColumns: `repeat(${level.width}, minmax(0, 1fr))`,
            }}
          >
            {grid.map((row) =>
              row.map((cell) => {
                const isPlayerOnCell = player.x === cell.x && player.y === cell.y;
                const enemiesOnCell = enemies.filter(e => e.x === cell.x && e.y === cell.y);
                const isAdjacent = isAdjacentToPlayer(cell.x, cell.y);
                
                // Predict if any enemy will step here on their very next turn
                const isPredictedPath = enemyPredictions.some(p => p.x === cell.x && p.y === cell.y);

                // Decide tile backgrounds
                let tileColor = 'bg-stone-50 border-stone-200';
                let tileContent = null;

                if (cell.type === CellType.Cake) {
                  tileColor = 'bg-rose-100 border-rose-300 ring-2 ring-rose-400/45';
                  tileContent = (
                    <div className="absolute inset-0 flex flex-col justify-center items-center">
                      <span className="text-xl md:text-2xl select-none leading-none">🎂</span>
                      <span className="text-[7px] md:text-[9px] font-bold text-rose-800 mt-0.5 leading-none">Cake</span>
                    </div>
                  );
                } else if (cell.type === CellType.Wall) {
                  tileColor = 'bg-amber-500 border-amber-600 shadow-[inset_0_-2px_0_rgba(180,83,9,0.3)] saturate-110';
                  tileContent = (
                    <div className="absolute inset-0 flex flex-col justify-center items-center">
                      <div className="w-[85%] h-[85%] bg-amber-400/80 rounded flex items-center justify-center border border-amber-300 shadow-xs">
                        <span className="text-[8px] md:text-[9px] text-amber-900 font-extrabold tracking-tighter leading-none select-none">CARAMEL</span>
                      </div>
                    </div>
                  );
                } else if (cell.type === CellType.Melted) {
                  // Melting / Bubble caramel trap showing cool indicator
                  const coolIndicator = 4 - (cell.turnsSpentMelted ?? 0);
                  const hasEnemyOnIt = enemiesOnCell.length > 0;
                  
                  // If an enemy is predicted to walk here next OR is currently stuck on it
                  const willTrapEnemy = isPredictedPath || hasEnemyOnIt;

                  tileColor = willTrapEnemy
                    ? 'bg-gradient-to-br from-amber-600 via-orange-600 to-yellow-500 border-yellow-400 shadow-inner ring-2 ring-yellow-400 scale-[1.01] z-10 animate-pulse'
                    : 'bg-orange-600 border-orange-700 shadow-inner ring-1 ring-orange-500/50 animate-pulse';

                  tileContent = (
                    <div className="absolute inset-0 flex flex-col justify-center items-center overflow-hidden rounded-lg">
                      {/* Bubbling animation elements */}
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(251,191,36,0.3)_0%,transparent_70%)] animate-pulse" />
                      
                      {/* Swirling/Vortex indicator if enemy is about to fall in or is already inside */}
                      {willTrapEnemy ? (
                        <div className="absolute inset-0 flex items-center justify-center animate-spin duration-2000 select-none opacity-40">
                          <span className="text-xl md:text-2xl text-amber-200">🌀</span>
                        </div>
                      ) : null}

                      {/* Little bubbling decoration */}
                      <span className="text-sm md:text-lg select-none leading-none z-2 relative drop-shadow">
                        {hasEnemyOnIt ? '🍯🕸️' : '🍯'}
                      </span>

                      {willTrapEnemy ? (
                        <span className="absolute top-0.5 text-[6px] md:text-[8px] font-black tracking-wider text-yellow-300 uppercase bg-amber-950/90 py-0.5 px-0.5 rounded border border-yellow-500/50 z-2 scale-75 leading-none">
                          {hasEnemyOnIt ? 'STUCK!' : '🌀FALL!'}
                        </span>
                      ) : null}

                      <div className="absolute bottom-0.5 bg-amber-950/85 text-yellow-300 text-[6px] md:text-[7px] font-bold px-0.5 rounded-sm flex items-center gap-0.5 mt-0.5 scale-75 leading-none z-2">
                        <Flame className="w-2 h-2 text-orange-400" />
                        <span>Melt:{coolIndicator}</span>
                      </div>
                    </div>
                  );
                }

                return (
                  <motion.div
                    id={`tile-${cell.x}-${cell.y}`}
                    key={`${cell.x}-${cell.y}`}
                    onClick={() => handleTileClick(cell.x, cell.y)}
                    whileHover={{ scale: 1.02 }}
                    className={`relative aspect-square w-8 h-8 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${tileColor} ${
                      isAdjacent && cell.type === CellType.Wall
                        ? 'ring-2 ring-orange-405 ring-offset-0 border-orange-500 saturate-120 animate-pulse z-10'
                        : ''
                    }`}
                  >
                    {/* Interactive Hover Border */}
                    {isAdjacent && cell.type !== CellType.Wall && (
                      <div className="absolute inset-0 border border-dashed border-amber-400 rounded-lg pointer-events-none opacity-70" />
                    )}

                    {/* Display content beneath */}
                    {tileContent}

                    {/* Path Prediction Indicator */}
                    {isPredictedPath && !isPlayerOnCell && enemiesOnCell.length === 0 && cell.type !== CellType.Wall && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-5 scale-90">
                        <motion.div
                          animate={{ scale: [0.95, 1.15, 0.95], opacity: [0.7, 1.0, 0.7] }}
                          transition={{ repeat: Infinity, duration: 1.25 }}
                          className={`w-[75%] h-[75%] rounded-full border border-dashed flex items-center justify-center cursor-help ${
                            cell.type === CellType.Melted
                              ? 'border-yellow-400 bg-red-600 shadow-sm shadow-red-500/50'
                              : 'border-red-500 bg-red-100/30'
                          }`}
                        >
                          <span className="text-[9px] md:text-sm text-red-600 select-none">
                            {cell.type === CellType.Melted ? '🌀' : '🐾'}
                          </span>
                        </motion.div>
                      </div>
                    )}

                    {/* Display player */}
                    {isPlayerOnCell && (
                      <motion.div
                        id="player-sprite"
                        layoutId="player"
                        className="absolute z-10 w-4/5 h-4/5 bg-amber-900 text-amber-50 rounded-lg border border-yellow-300 flex items-center justify-center shadow cursor-grab active:cursor-grabbing"
                      >
                        <span className="text-base sm:text-lg md:text-xl select-none leading-none">👨‍🍳</span>
                      </motion.div>
                    )}

                    {/* Display enemies */}
                    {!isPlayerOnCell && enemiesOnCell.length > 0 && (
                      <div className="absolute z-10 inset-0 flex flex-col items-center justify-center gap-0.5 pointer-events-none">
                        {enemiesOnCell.map((enemy) => (
                          <motion.div
                            id={`enemy-sprite-${enemy.id}`}
                            key={enemy.id}
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            className="relative flex items-center justify-center cursor-help"
                          >
                            <div
                              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center border border-white text-[10px] sm:text-xs shadow-xs"
                              style={{ backgroundColor: enemy.color }}
                              title={`${enemy.name} (${enemy.isStuck ? '身動き不可' : '進行中'})`}
                            >
                              {enemy.type === 'ant' ? '🐜' : enemy.type === 'mouse' ? '🐭' : '🍪'}
                            </div>
                            {enemy.isStuck && (
                              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-600 text-[6px] text-white font-bold items-center justify-center select-none leading-none">🍯</span>
                              </span>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* On-screen Arrow Controllers for mobile/tactile users - small design */}
        <div className="flex flex-col items-center gap-1 mt-1 shrink-0 md:hidden scale-90">
          <div className="grid grid-cols-3 gap-1.5 w-36 font-sans">
            <div />
            <button
              id="btn-ctrl-up"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }))}
              className="p-1.5 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded-lg flex items-center justify-center active:scale-95 border border-amber-600"
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <div />

            <button
              id="btn-ctrl-left"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }))}
              className="p-1.5 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded-lg flex items-center justify-center active:scale-95 border border-amber-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="bg-amber-100 rounded-lg flex items-center justify-center text-[10px] font-bold text-amber-900 select-none">
              移動
            </div>
            <button
              id="btn-ctrl-right"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))}
              className="p-1.5 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded-lg flex items-center justify-center active:scale-95 border border-amber-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div />
            <button
              id="btn-ctrl-down"
              onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }))}
              className="p-1.5 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded-lg flex items-center justify-center active:scale-95 border border-amber-600"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            <div />
          </div>
        </div>
      </div>

      {/* 3. Bottom Screen Area: Action Logs Feed (Requested: Horizontal full-width logs on bottom!) */}
      <div className="bg-stone-900 text-stone-100 rounded-2xl p-2.5 px-4 border border-stone-800 shadow-md flex flex-col shrink-0 h-[72px] overflow-hidden">
        <div className="text-[10px] text-stone-400 font-bold tracking-wider uppercase mb-1 border-b border-stone-800 pb-0.5 flex items-center justify-between">
          <span className="flex items-center gap-1">📝 リアルタイム戦況ログ</span>
          <span className="flex items-center gap-1 text-[9px] text-stone-400 font-normal">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping inline-block" /> Live Feed
          </span>
        </div>
        <div className="flex-1 overflow-y-auto space-y-1 text-[10.5px] font-mono pr-1 scrollbar-thin">
          <AnimatePresence initial={false}>
            {actionLog.map((log, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className={`py-0.5 border-l border-transparent ${idx === 0 ? 'text-yellow-300 font-semibold border-l-2 border-yellow-400 pl-1.5' : 'text-stone-300 pl-1.5'}`}
              >
                {log}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
