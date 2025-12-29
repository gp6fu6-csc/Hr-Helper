
import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen">
      {children}
      <footer className="py-8 text-center text-slate-400 text-sm">
        &copy; {new Date().getFullYear()} HR 抽籤與分組小助手 Pro. 為現代辦公環境設計。
      </footer>
    </div>
  );
};
