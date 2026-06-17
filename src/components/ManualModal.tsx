/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Flame, ShieldAlert, Zap, Layers, Volume2 } from 'lucide-react';
import { motion } from 'motion/react';

interface ManualModalProps {
  onClose: () => void;
}

export default function ManualModal({ onClose }: ManualModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative w-full max-w-lg overflow-hidden bg-amber-50 rounded-2xl border-4 border-amber-800 shadow-2xl max-h-[90vh] flex flex-col"
      >
        {/* Ribbon Header */}
        <div className="bg-amber-800 text-amber-50 px-6 py-4 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-2">
            <Layers className="text-yellow-400 w-5 h-5 fill-current animate-pulse" />
            <h2 className="font-sans font-bold text-lg tracking-wider text-amber-50">
              パティシエ秘伝のキャラメルレシピ
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-amber-700 transition"
            aria-label="マニュアルを閉じる"
          >
            <X className="w-5 h-5 text-amber-50" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-6 font-sans text-amber-950 text-sm leading-relaxed">
          {/* Objective Card */}
          <div className="p-4 bg-yellow-100 rounded-xl border border-yellow-300 flex gap-3">
            <ShieldAlert className="w-6 h-6 shrink-0 text-amber-700" />
            <div>
              <h3 className="font-bold text-amber-900 mb-1">
                【目的】甘いケーキを守り抜け！
              </h3>
              <p className="text-amber-900">
                画面端の出現口から、甘い匂いに呼び寄せられたアリやネズミなどの侵入者が現れ、一番奥にある
                <span className="font-bold underline text-amber-800">「極上マカロンケーキ」</span>
                を目指して進みます。彼らがケーキにたどり着く前にトラップで撃退してください！
              </p>
            </div>
          </div>

          {/* Gameplay Loop */}
          <div className="space-y-4">
            <h3 className="font-bold text-amber-900 flex items-center gap-2 border-b-2 border-amber-200 pb-1">
              <Flame className="w-4 h-4 text-orange-500 fill-current" />
              キャラメル溶解アクション
            </h3>

            <div className="grid grid-cols-1 gap-3">
              <div className="p-3 bg-amber-100/50 rounded-lg flex gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-800 text-amber-50 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <h4 className="font-bold text-amber-950">キャラメル壁（固形）</h4>
                  <p className="text-xs text-amber-900 mt-0.5">
                    黄色い高密度の四角い壁。侵入者もあなたも通ることができません。
                  </p>
                </div>
              </div>

              <div className="p-3 bg-amber-100/50 rounded-lg flex gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-500 text-amber-50 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <h4 className="font-bold text-amber-950 flex items-center gap-1">
                    溶けた熱々キャラメル（トラップ）
                  </h4>
                  <p className="text-xs text-amber-900 mt-0.5">
                    あなたがキャラメル壁の隣に立ち、<span className="font-bold text-amber-800">壁をタップまたはクリック</span>するとバーナーで加熱され、
                    <span className="text-orange-600 font-bold">ドロドロの粘着トラップ</span>に早変わり！
                    侵入者がここを踏むと身動きが取れなくなります。
                  </p>
                </div>
              </div>

              <div className="p-3 bg-amber-100/50 rounded-lg flex gap-3">
                <span className="w-6 h-6 rounded-full bg-amber-900 text-amber-50 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <h4 className="font-bold text-amber-950">再結晶・捕獲完了！</h4>
                  <p className="text-xs text-amber-900 mt-0.5">
                    溶けたキャラメルは時間が経つと徐々に冷めて、<span className="font-bold text-amber-800">再度カチカチの壁に戻ります！</span>
                    その時に敵が足止めされていれば、キャラメルに完全に閉じ込められて封印（撃退）されます！
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Controls Information */}
          <div className="p-4 bg-amber-900/5 text-amber-950 rounded-xl border border-amber-200">
            <h3 className="font-bold text-amber-900 mb-2 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-600 fill-current" />
              操作方法
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs text-amber-900">
              <li>
                <span className="font-bold">移動：</span>
                画面の【矢印ボタン】を押すか、キーボードの【矢印キー / WASDキー】でスイスイ移動。
              </li>
              <li>
                <span className="font-bold">溶かす（Melt）：</span>
                自分の<span className="font-bold text-orange-700">隣（上下左右）にあるキャラメル壁を直接タップ/クリック</span>するか、移動後に隣の壁に向けてアクション！
              </li>
              <li>
                <span className="font-bold">ターン制：</span>
                あなたが1ステップ「動く」か「キャラメルを溶かす」と「1ターン」経過。あなたが行動するたびに、敵も1マス進みます。
              </li>
            </ul>
          </div>

          {/* Sound & Advice */}
          <div className="bg-amber-100 rounded-lg p-3 text-xs text-amber-900 flex flex-col gap-2">
            <div className="flex items-start gap-2.5">
              <Volume2 className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-amber-950">パティシエ直伝：溶かす黄金タイミング！</p>
                <p className="mt-0.5">
                  敵の目の前にあるキャラメルの壁を先回りして溶かしておきましょう。
                </p>
              </div>
            </div>
            
            <div className="space-y-1.5 pl-6 border-l-2 border-amber-300 text-xs">
              <p>
                <strong className="text-red-700">🐾（赤い足跡）:</strong> 敵が【次のターン】に進む予定の床マスです！予測ルートで待ち伏せします。
              </p>
              <p>
                <strong className="text-orange-700">⏳ 溶かす頃合い:</strong> 溶けた直後の <strong>「Melt: 4」〜「Melt: 1」</strong> の間に敵がそのマスを踏むと、キャラメルに足を取られます（Stuck!）。
              </p>
              <p>
                <strong className="text-amber-800">🧱 固めて撃退:</strong> 時間切れ（<b>Meltが 0 に戻るターン</b>）の瞬間に敵がトラップ上に残っていれば、再硬化するキャラメル壁が一撃で敵を完璧に封印（撃退）してくれます！
              </p>
            </div>
          </div>
        </div>

        {/* Footer Close Button */}
        <div className="bg-amber-100/80 px-6 py-4 border-t border-amber-200 text-center shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-amber-800 hover:bg-amber-700 font-bold text-amber-50 rounded-lg shadow-md hover:shadow-lg active:scale-95 transition-all text-sm w-full md:w-auto cursor-pointer"
          >
            レシピを閉じてキッチンに戻る
          </button>
        </div>
      </motion.div>
    </div>
  );
}
