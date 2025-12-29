
import React, { useState, useCallback } from 'react';
import { Users, Shuffle, Settings, Download, Sparkles, Wand2, FileSpreadsheet } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Group } from '../types';

interface Props {
  names: string[];
  onGroupsChange: (groups: Group[]) => void;
}

export const Grouping: React.FC<Props> = ({ names, onGroupsChange }) => {
  const [groupSize, setGroupSize] = useState<number>(4);
  const [groups, setGroups] = useState<Group[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAiSuggesting, setIsAiSuggesting] = useState(false);

  const performGrouping = useCallback(() => {
    setIsGenerating(true);
    
    // Shuffle logic
    const shuffled = [...names].sort(() => Math.random() - 0.5);
    const newGroups: Group[] = [];
    
    for (let i = 0; i < shuffled.length; i += groupSize) {
      const chunk = shuffled.slice(i, i + groupSize);
      newGroups.push({
        id: Math.random().toString(36).substr(2, 9),
        // Fix: Use 'name' property as defined in types.ts
        name: `第 ${newGroups.length + 1} 組`,
        members: chunk
      });
    }

    setGroups(newGroups);
    onGroupsChange(newGroups);
    setTimeout(() => setIsGenerating(false), 500);
  }, [names, groupSize, onGroupsChange]);

  const suggestTeamNames = async () => {
    if (groups.length === 0) return;
    setIsAiSuggesting(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `我正在舉辦一場公司團隊建立活動，目前有 ${groups.length} 個分組。請幫我生成 ${groups.length} 個充滿創意、正能量且有趣的團隊名稱。請使用台灣繁體中文，名稱只需包含名稱本身，並以換行分隔。`,
      });
      
      const suggestedNames = response.text.trim().split('\n').map(n => n.replace(/^\d+\.\s*/, '').trim());
      
      const updatedGroups = groups.map((group, idx) => ({
        ...group,
        // Fix: Use 'name' property as defined in types.ts
        name: suggestedNames[idx] || group.name
      }));
      setGroups(updatedGroups);
      onGroupsChange(updatedGroups);
    } catch (e) {
      console.error("AI Error:", e);
    } finally {
      setIsAiSuggesting(false);
    }
  };

  const handleDownloadCSV = () => {
    let csvContent = "\uFEFF組別,姓名\n"; // Add BOM for Excel compatibility
    groups.forEach(g => {
      g.members.forEach(m => {
        // Fix: Use 'g.name' property instead of 'title'
        csvContent += `"${g.name}","${m}"\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `分組結果_${new Date().toLocaleDateString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadTXT = () => {
    // Fix: Use 'g.name' property instead of 'title'
    const text = groups.map(g => `${g.name}\n${g.members.map(m => `- ${m}`).join('\n')}`).join('\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '分組結果.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-3xl shadow-xl p-8 border border-slate-100">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="bg-indigo-50 p-4 rounded-2xl">
              <Settings className="text-indigo-600" size={32} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-800">分組設定</h2>
              <p className="text-slate-500">設定每組的理想人數上限。</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center bg-slate-100 rounded-2xl p-1 pr-4">
              <label className="text-xs font-bold text-slate-400 uppercase px-3">每組人數</label>
              <input 
                type="number" 
                min="2" 
                max={names.length}
                value={groupSize} 
                onChange={(e) => setGroupSize(parseInt(e.target.value) || 2)}
                className="w-16 bg-white border-none rounded-xl px-3 py-2 font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            
            <button
              onClick={performGrouping}
              className="bg-indigo-600 text-white font-bold py-4 px-8 rounded-2xl flex items-center gap-2 hover:bg-indigo-700 active:scale-95 transition-all shadow-lg shadow-indigo-100"
            >
              <Shuffle size={20} />
              生成分組結果
            </button>
          </div>
        </div>
      </div>

      {groups.length > 0 && (
        <div className="flex flex-col gap-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Users className="text-indigo-600" />
              分組結果呈現
            </h3>
            <div className="flex gap-2">
               <button
                onClick={suggestTeamNames}
                disabled={isAiSuggesting}
                className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-xl text-sm font-bold hover:bg-amber-100 transition-colors border border-amber-200 disabled:opacity-50"
              >
                <Wand2 size={16} />
                {isAiSuggesting ? 'AI 思考中...' : 'AI 創意命名'}
              </button>
              <button
                onClick={handleDownloadCSV}
                className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-xl text-sm font-bold hover:bg-green-100 transition-colors border border-green-200"
              >
                <FileSpreadsheet size={16} />
                匯出 CSV
              </button>
              <button
                onClick={handleDownloadTXT}
                className="flex items-center gap-2 px-4 py-2 bg-white text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors border border-slate-200"
              >
                <Download size={16} />
                匯出文字檔
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {groups.map((group, idx) => (
              <div 
                key={group.id}
                className={`bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden transition-all hover:shadow-xl hover:-translate-y-1 animate-[fadeIn_0.5s_ease-out]`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
                  {/* Fix: Use 'group.name' property instead of 'title' */}
                  <h4 className="text-white font-bold truncate pr-2">{group.name}</h4>
                  <span className="bg-white/20 text-white text-[10px] font-bold px-2 py-0.5 rounded-full backdrop-blur-sm whitespace-nowrap">
                    {group.members.length} 位成員
                  </span>
                </div>
                <div className="p-6 space-y-3">
                  {group.members.map((member, mIdx) => (
                    <div 
                      key={`${group.id}-${mIdx}`}
                      className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:bg-indigo-50 hover:border-indigo-100 transition-colors group"
                    >
                      <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-[10px] font-bold text-slate-400 group-hover:text-indigo-500 shadow-sm border border-slate-100">
                        {mIdx + 1}
                      </div>
                      <span className="text-sm font-medium text-slate-700">{member}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {groups.length === 0 && !isGenerating && (
        <div className="py-24 flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-300 opacity-50">
          <Sparkles size={64} className="text-slate-300 mb-4" />
          <p className="text-xl font-bold text-slate-400">準備好開始分組了嗎？</p>
          <p className="text-sm text-slate-400">設定每組人數上限後點擊「生成分組結果」。</p>
        </div>
      )}
    </div>
  );
};
