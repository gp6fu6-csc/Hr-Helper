
import React, { useState, useMemo } from 'react';
import { Upload, Trash2, UserPlus, ClipboardList, AlertCircle, Sparkles } from 'lucide-react';

interface Props {
  initialNames: string[];
  onUpdate: (names: string[]) => void;
}

export const NameListInput: React.FC<Props> = ({ initialNames, onUpdate }) => {
  const [inputText, setInputText] = useState(initialNames.join('\n'));
  const [isSuccess, setIsSuccess] = useState(false);

  const MOCK_NAMES = [
    "林大為", "陳小芬", "張志強", "王美玲", "李柏翰", 
    "吳淑華", "劉家豪", "蔡雅雯", "楊子軒", "許美惠", 
    "鄭家齊", "黃詩涵", "郭立偉", "謝宜君", "曾俊傑", 
    "羅佳玲", "何承翰", "蘇雅婷", "江志宏", "蕭美雲"
  ];

  const processedNames = useMemo(() => {
    return inputText.split(/[\n,]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);
  }, [inputText]);

  const duplicates = useMemo(() => {
    const seen = new Set<string>();
    const dupes = new Set<string>();
    processedNames.forEach(name => {
      if (seen.has(name)) {
        dupes.add(name);
      }
      seen.add(name);
    });
    return Array.from(dupes);
  }, [processedNames]);

  const handleApply = () => {
    onUpdate(processedNames);
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const combined = inputText ? inputText + '\n' + content : content;
      setInputText(combined);
    };
    reader.readAsText(file);
  };

  const handleClear = () => {
    if (confirm('確定要清除所有名單嗎？')) {
      setInputText('');
      onUpdate([]);
    }
  };

  const loadMockData = () => {
    const combined = inputText ? inputText + '\n' + MOCK_NAMES.join('\n') : MOCK_NAMES.join('\n');
    setInputText(combined);
  };

  const removeDuplicates = () => {
    const unique = Array.from(new Set(processedNames));
    setInputText(unique.join('\n'));
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-100 transition-all">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <ClipboardList className="text-indigo-600" />
          參與人員設定
        </h2>
        <div className="flex gap-2">
          <button 
            onClick={loadMockData}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-amber-600 bg-amber-50 rounded-full border border-amber-200 hover:bg-amber-100 transition-colors"
          >
            <Sparkles size={14} />
            載入範例名單
          </button>
          <div className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
            已偵測到 {processedNames.length} 位參與者
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="relative">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            貼上姓名 (每行一位，或使用逗號隔開)
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full h-80 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none transition-all font-mono text-sm"
            placeholder="王小明&#10;李美玲&#10;張三..."
          />
          
          {duplicates.length > 0 && (
            <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm font-bold text-red-600">
                  <AlertCircle size={16} />
                  偵測到重複姓名
                </div>
                <button 
                  onClick={removeDuplicates}
                  className="text-xs bg-white border border-red-200 text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                >
                  一鍵移除重複
                </button>
              </div>
              <p className="text-xs text-red-500 line-clamp-2">
                重複項目：{duplicates.join(', ')}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-slate-50 p-6 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-300 transition-colors cursor-pointer relative group">
            <input
              type="file"
              accept=".csv,.txt"
              onChange={handleFileUpload}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            <div className="text-center">
              <Upload className="mx-auto mb-2 text-slate-400 transition-colors group-hover:text-indigo-500" size={32} />
              <p className="font-medium text-slate-700">點擊或拖放以上傳 CSV</p>
              <p className="mt-1 text-xs text-slate-500">支援 .csv 與 .txt 檔案</p>
            </div>
          </div>

          <div className="bg-indigo-50 p-6 rounded-xl">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-indigo-900">
              <UserPlus size={18} /> 使用小技巧
            </h3>
            <ul className="space-y-2 text-sm text-indigo-700">
              <li>• 您可以直接從 Excel 或 Google 試算表複製姓名貼上。</li>
              <li>• 系統會自動根據換行或逗號分割姓名。</li>
              <li>• 如果有重複姓名，系統會自動標記並提供移除選項。</li>
            </ul>
          </div>

          <div className="mt-auto flex gap-4">
            <button
              onClick={handleApply}
              className={`flex-1 py-3 px-6 rounded-xl font-bold text-white transition-all shadow-lg active:scale-95 ${
                isSuccess ? 'bg-green-500' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {isSuccess ? '名單已成功更新！' : '更新參與者名單'}
            </button>
            <button
              onClick={handleClear}
              className="px-4 py-3 border border-slate-200 rounded-xl text-slate-600 transition-all hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-95"
              title="清除名單"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
