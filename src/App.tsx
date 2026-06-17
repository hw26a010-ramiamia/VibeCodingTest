/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { HelpCircle, Cake, Sparkles, Flame, Trophy, Info, FlameKindling } from 'lucide-react';
import { LEVELS } from './data/levels';
import GameScreen from './components/GameScreen';
import ManualModal from './components/ManualModal';

export default function App() {
  const [currentLevelIndex, setCurrentLevelIndex] = useState<number>(0);
  const [showManual, setShowManual] = useState<boolean>(true); // start open so players can read the instructions!
  const [started, setStarted] = useState<boolean>(false);

  const handleStartGame = () => {
    setStarted(true);
    setShowManual(false);
  };

  return (
    <div id="app_root" className="min-h-screen bg-stone-100 flex flex-col font-sans selection:bg-amber-200">
      
      {/* Dynamic drifting bubbles decoration in the layout background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20">
        <div className="absolute top-10 left-12 w-24 h-24 rounded-full bg-amber-400 blur-2xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-40 h-40 rounded-full bg-orange-300 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 w-32 h-32 rounded-full bg-yellow-200 blur-2xl" />
      </div>

      {/* Main Container */}
      <div className="relative z-10 flex flex-col flex-1">
        
        {!started ? (
          /* Welcome/Title Screen */
          <div id="title_screen" className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-4xl mx-auto">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="bg-white/80 p-8 md:p-12 rounded-3xl border-4 border-amber-900 shadow-2xl relative overflow-hidden backdrop-blur-md"
            >
              {/* Outer brand visual */}
              <div className="absolute top-0 right-0 -mr-6 -mt-6 w-24 h-24 bg-amber-500 rounded-full flex items-center justify-center animate-bounce">
                <span className="text-3xl">🍯</span>
              </div>

              <div className="flex justify-center mb-4">
                <span className="bg-orange-100 text-orange-700 text-xs font-black uppercase px-3 py-1.5 rounded-full inline-flex items-center gap-1 border border-orange-200">
                  <Flame className="w-3.5 h-3.5 fill-current" /> パズルディフェンスゲーム
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl font-black text-amber-950 tracking-tight leading-tight select-none font-sans">
                メルティ・キャラメル
              </h1>
              <p className="text-amber-800 text-sm md:text-base font-semibold mt-2 max-w-lg mx-auto">
                〜 キャラメルを熱で溶かして、ケーキを狙う敵を足止めせよ！ 〜
              </p>

              {/* Game highlight cards (bento style, extremely elegant) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 text-left text-xs font-sans text-amber-900">
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/60 shadow-sm">
                  <div className="font-bold text-sm text-amber-950 mb-1 flex items-center gap-1.5">
                    <FlameKindling className="w-4 h-4 text-orange-500" />
                    溶解＆粘着トラップ！
                  </div>
                  隣の硬いキャラメルブロックを熱して溶かすと、敵を足止めするドロドロの沼が生まれます。
                </div>
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200/60 shadow-sm">
                  <div className="font-bold text-sm text-amber-950 mb-1 flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-yellow-600" />
                    再結晶して、完全封印！
                  </div>
                  溶けたキャラメルは一定ターンで再硬化して元の壁に戻ります。上に乗っている敵は閉じ込められ撃退されます！
                </div>
              </div>

              {/* Start Menu Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  id="btn-main-howtoplay"
                  onClick={() => setShowManual(true)}
                  className="px-6 py-3 bg-amber-800 hover:bg-amber-700 text-amber-50 font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <HelpCircle className="w-5 h-5 text-yellow-400" /> レシピ本を読む
                </button>
                <button
                  id="btn-main-start"
                  onClick={handleStartGame}
                  className="px-8 py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-amber-950 border-2 border-amber-200 font-extrabold rounded-xl transition cursor-pointer shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2 text-lg"
                >
                  キッチンに立つ！ <Cake className="w-5 h-5 fill-current" />
                </button>
              </div>

              <div className="mt-6 flex justify-center gap-7 text-xs text-amber-850 font-semibold border-t border-amber-100 pt-4">
                <span className="flex items-center gap-1">🎮 キーボード「WASD / 矢印キー」対応</span>
                <span className="flex items-center gap-1">📱 タッチ対応</span>
              </div>

            </motion.div>
          </div>
        ) : (
          /* Active Gameplay Screen */
          <div className="flex-1 flex flex-col py-6 items-center">
            {/* Top Minimal Branding */}
            <div className="w-full max-w-5xl px-4 flex justify-between items-center mb-2 z-10 shrink-0">
              <button
                id="back-to-title-btn"
                onClick={() => setStarted(false)}
                className="text-xs font-bold text-amber-900 bg-amber-200/60 hover:bg-amber-250 hover:text-amber-950 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                ◀ タイトルへ戻る
              </button>
              <div className="text-center font-sans">
                <span className="text-xl">👨‍🍳 🍯 ✨</span>
              </div>
              <button
                id="recipe-book-float-btn"
                onClick={() => setShowManual(true)}
                className="text-xs font-bold text-amber-900 bg-amber-200/60 hover:bg-amber-250 hover:text-amber-950 px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 cursor-pointer"
              >
                <HelpCircle className="w-4 h-4 text-amber-800" /> レシピ本を見る
              </button>
            </div>

            <GameScreen
              levels={LEVELS}
              currentLevelIndex={currentLevelIndex}
              onLevelSelect={setCurrentLevelIndex}
              onShowManual={() => setShowManual(true)}
            />
          </div>
        )}

      </div>

      {/* Beautiful minimal footer */}
      <footer className="py-4 text-center text-[11px] text-amber-900/60 font-mono select-none mt-auto">
        &copy; 2026 Melty Caramel Kitchen — Sweet Defense Craft
      </footer>

      {/* Manual / Recipe Book modal popup overlay */}
      <AnimatePresence>
        {showManual && (
          <ManualModal onClose={() => setShowManual(false)} />
        )}
      </AnimatePresence>
    </div>
  );
}
