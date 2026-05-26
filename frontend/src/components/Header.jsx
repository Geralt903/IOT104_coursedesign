import React from 'react';
import { User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Header = ({ status, onOpenSettings, userName }) => {
  const { t } = useLanguage();
  return (
    <div className="relative w-full pb-8">
      {/* Top Bar with Settings Icon */}
      <div className="flex justify-end p-4">
        <button
          onClick={onOpenSettings}
          className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shadow-sm hover:bg-blue-200 transition-colors cursor-pointer"
          aria-label="User Settings"
        >
          <User className="w-6 h-6 text-blue-600" />
        </button>
      </div>

      {/* Hero & Status */}
      <div className="flex flex-col items-center px-6">
        {/* Placeholder for Hero Image */}
        <div className="w-48 h-48 mb-6 bg-brand-mint/30 rounded-[3rem] flex items-center justify-center shadow-sm">
           <span className="text-6xl" role="img" aria-label="sleeping face">😴</span> 
        </div>
        
        <div className="flex flex-col items-center justify-center pt-2">
          <p className="text-slate-400 font-medium text-sm mb-1">
            Hi, {userName || 'User'}
          </p>
          <h1 className="text-2xl font-bold text-slate-800 mb-8 text-center leading-tight max-w-sm px-4">
            {status?.greeting || t('greetingDefault')}
          </h1>
        </div>

        {/* Core State */}
        <div className="flex items-baseline gap-2">
          <span className="text-7xl font-light text-slate-800 tracking-tighter">
            {status?.targetTemp || "26"}
          </span>
          <span className="text-3xl font-medium text-slate-400">°C</span>
        </div>
        <span className="text-sm text-slate-400 mt-2 font-medium">{t('acTargetTemp')}</span>
      </div>
    </div>
  );
};

export default Header;
