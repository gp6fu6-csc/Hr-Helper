
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, Play, RotateCcw, UserCheck, History, XCircle, Users } from 'lucide-react';
import confetti from 'https://cdn.skypack.dev/canvas-confetti';
import { GoogleGenAI } from "@google/genai";
import { Group } from '../types';

interface Props {
  names: string[];
  groups?: Group[];
}

export const LuckyDraw: React.FC<Props> = ({ names, groups = [] }) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [allowRepetition, setAllowRepetition] = useState(false);
  const [history, setHistory] = useState<{name: string, group?: string}[]>([]);
  const [availableNames, setAvailableNames] = useState<string[]>([...names]);
  const [aiGreeting, setAiGreeting] = useState<string>("");

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    setAvailableNames([...names]);
    setHistory([]);
    setWinner(null);
  }, [names]);

  const findGroupName = (name: string) => {
    const group = groups.find(g => g.members.includes(name));
    // Fix: Accessing 'name' property instead of 'title' as defined in types.ts
    return group?.name;
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4f46e5', '#818cf8', '#f472b6']
    });
  };

  const generateAIGreeting = async (winnerName: string) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `請為剛在抽獎活動中中獎的 ${winnerName} 生成一段簡短且熱情的祝賀詞。語氣要專業且友善，適合 HR 使用，請使用台灣繁體中文。只需產出一句話。`,
      });
      setAiGreeting(response.text || "");
    } catch (e) {
      setAiGreeting("恭喜這位幸運的得主！");
    }
  };

  const startDraw = useCallback(() => {
    if (isDrawing || availableNames.length === 0) return;

    setIsDrawing(true);
    setWinner(null);
    setAiGreeting("");
    
    let speed = 50;
    const duration = 3000;
    const startTime = Date.now();

    const tick = () => {
      setCurrentIndex(prev => (prev + 1) % availableNames.length);
      
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        intervalRef.current = window.setTimeout(tick, speed);
      } else {
        const finalWinnerIndex = Math.floor(Math.random() * availableNames.length);
        const finalWinner = availableNames[finalWinnerIndex];
        const winnerGroup = findGroupName(finalWinner);
        
        setWinner(finalWinner);
        setHistory(prev => [{ name: finalWinner, group: winnerGroup }, ...prev]);
        setIsDrawing(false);
        triggerConfetti();
        generateAIGreeting(finalWinner);

        if (!allowRepetition) {
          setAvailableNames(prev => prev.filter((_, idx) => idx !== finalWinnerIndex));
        }
      }
    };

    tick();
  }, [isDrawing, availableNames, allowRepetition, groups]);

  const resetDraw = () => {
    if (confirm('確定要重置所有抽籤進度嗎？')) {
      setAvailableNames([...names]);
      setWinner(null);
      setHistory([]);
      setAiGreeting("");
      setIsDrawing(false);
      if (intervalRef.current) clearTimeout(intervalRef.current);
    }
  };

  const removeHistoryItem = (idx: number) => {
    setHistory(prev => prev.filter((_, i) => i !== idx));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 space-y-8">
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 flex flex-col items-center justify-center p-12 min-h-[400px] relative">
          <div className="absolute top-6 left-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full">
                <Trophy size={16} className="text-amber-500" />
                獎品抽籤
              </div>
              <label className="group flex cursor-pointer items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={allowRepetition} 
                  onChange={(e) => setAllowRepetition(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span className="text-xs font-medium text-slate-500 transition-colors group-hover:text-slate-700">
                  允許重複中獎
                </span>
              </label>
            </div>
          </div>

          <div className="w-full text-center">
            {isDrawing ? (
              <div className="animate-pulse text-6xl font-black tracking-tighter text-indigo-600 transition-all md:text-8xl">
                {availableNames[currentIndex]}
              </div>
            ) : winner ? (
              <div className="flex flex-col items-center animate-[bounce_1s_ease-in-out_infinite]">
                <div className="mb-2 text-xl font-bold uppercase tracking-widest text-amber-500">恭喜中獎！</div>
                
                {findGroupName(winner) && (
                  <div className="mb-2 flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-sm font-bold border border-indigo-100">
                    <Users size={14} />
                    來自：{findGroupName(winner)}
                  </div>
                )}

                <div className="mb-4 text-6xl font-black text-indigo-600 drop-shadow-lg md:text-8xl">
                  {winner}
                </div>
                {aiGreeting && (
                  <p className="mx-auto max-w-md animate-[fadeIn_0.5s_ease-in] text-lg italic text-slate-600">
                    "{aiGreeting}"
                  </p>
                )}
              </div>
            ) : (
              <div className="text-6xl font-black tracking-tighter text-slate-200 md:text-8xl">
                準備好了嗎？
              </div>
            )}
          </div>

          <div className="mt-12 flex w-full max-w-sm gap-4">
            <button
              onClick={startDraw}
              disabled={isDrawing || availableNames.length === 0}
              className="flex flex-1 items-center justify-center gap-3 rounded-2xl bg-indigo-600 px-8 py-4 font-bold text-white shadow-xl shadow-indigo-200 transition-all hover:bg-indigo-700 active:scale-95 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              <Play fill="white" size={20} />
              {isDrawing ? '抽籤中...' : '開始抽籤'}
            </button>
            <button
              onClick={resetDraw}
              disabled={isDrawing}
              className="rounded-2xl border-2 border-slate-200 bg-white px-6 py-4 text-slate-400 transition-all hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 active:scale-95"
              title="重置"
            >
              <RotateCcw size={24} />
            </button>
          </div>

          {availableNames.length === 0 && !isDrawing && names.length > 0 && (
            <p className="mt-4 text-sm font-medium text-red-500">名單內已無符合資格的人選！</p>
          )}
          <div className="mt-8 text-xs font-bold uppercase tracking-widest text-slate-400">
            目前池中還有 {availableNames.length} 人
          </div>
        </div>
      </div>

      <div className="flex flex-col rounded-3xl border border-slate-100 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <h3 className="flex items-center gap-2 font-bold text-slate-800">
            <History size={18} className="text-indigo-600" />
            中獎紀錄
          </h3>
          <span className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-500">
            {history.length}
          </span>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[500px]">
          {history.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-20 opacity-30">
              <UserCheck size={48} className="mb-2" />
              <p className="text-sm">尚未有中獎紀錄</p>
            </div>
          ) : (
            history.map((item, i) => (
              <div 
                key={`${item.name}-${i}`} 
                className="group flex flex-col rounded-2xl border border-transparent bg-slate-50 p-4 transition-all animate-[fadeIn_0.3s_ease-out] hover:border-indigo-100 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600">
                      {history.length - i}
                    </div>
                    <div>
                      <span className="font-medium text-slate-700">{item.name}</span>
                      {item.group && (
                        <span className="ml-2 text-[10px] text-slate-400">({item.group})</span>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => removeHistoryItem(i)}
                    className="text-slate-300 opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
                  >
                    <XCircle size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
