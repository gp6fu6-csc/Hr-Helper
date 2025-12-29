
import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { NameListInput } from './components/NameListInput';
import { LuckyDraw } from './components/LuckyDraw';
import { Grouping } from './components/Grouping';
import { View, Group } from './types';
import { Users, Gift, Settings2 } from 'lucide-react';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<View>('setup');
  const [names, setNames] = useState<string[]>([]);
  const [currentGroups, setCurrentGroups] = useState<Group[]>([]);

  const handleNamesChange = (newNames: string[]) => {
    setNames(newNames);
    // 當名單變更時，清除舊的分組狀態
    setCurrentGroups([]);
  };

  const renderContent = () => {
    if (names.length === 0 && activeView !== 'setup') {
      return (
        <div className="flex flex-col items-center justify-center h-64 text-slate-500">
          <Settings2 size={48} className="mb-4 opacity-20" />
          <p className="text-lg">請先在「名單設定」分頁加入成員姓名。</p>
          <button 
            onClick={() => setActiveView('setup')}
            className="mt-4 text-indigo-600 hover:underline font-medium"
          >
            前往名單設定
          </button>
        </div>
      );
    }

    switch (activeView) {
      case 'setup':
        return <NameListInput initialNames={names} onUpdate={handleNamesChange} />;
      case 'lucky-draw':
        return <LuckyDraw names={names} groups={currentGroups} />;
      case 'grouping':
        return <Grouping names={names} onGroupsChange={setCurrentGroups} />;
      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto px-4 py-8">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">HR 抽籤與分組小助手</h1>
            <p className="text-slate-500">輕鬆管理名單、抽取獎品並自動完成團隊分組。</p>
          </div>
          
          <nav className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-200">
            <button
              onClick={() => setActiveView('setup')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeView === 'setup' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Settings2 size={18} />
              名單設定
            </button>
            <button
              onClick={() => setActiveView('lucky-draw')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeView === 'lucky-draw' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Gift size={18} />
              獎品抽籤
            </button>
            <button
              onClick={() => setActiveView('grouping')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeView === 'grouping' 
                  ? 'bg-indigo-600 text-white shadow-md' 
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Users size={18} />
              自動分組
            </button>
          </nav>
        </header>

        <main className="min-h-[500px]">
          {renderContent()}
        </main>
      </div>
    </Layout>
  );
};

export default App;
