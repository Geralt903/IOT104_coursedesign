import React from 'react';
import { User } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import bannerImage from '../assets/banner.png';

const Header = ({ status, onOpenSettings, userName }) => {
  const { t } = useLanguage();
  
  // Directly map the backend ENUM code to the translation key
  const getTranslatedCategory = (categoryCode) => {
    if (!categoryCode) return t('greetingDefault');
    const safeKey = `category_${categoryCode}`;
    return t(safeKey) !== safeKey ? t(safeKey) : categoryCode;
  };

  return (
    <div className="relative w-full pb-8">
      {/* Full width hero banner */}
      <div className="w-full h-48 relative">
        <img src={bannerImage} alt="Bedroom Banner" className="w-full h-full object-cover object-center" />
        {/* Top Bar with Settings Icon overlaid on banner */}
        <div className="absolute top-0 right-0 p-4 z-10">
          <button
            onClick={onOpenSettings}
            className="w-12 h-12 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm hover:bg-white/70 transition-colors cursor-pointer"
            aria-label="User Settings"
          >
            <User className="w-6 h-6 text-slate-700" />
          </button>
        </div>
        {/* Soft gradient fade into content */}
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-brand-bg to-transparent pointer-events-none"></div>
      </div>

      {/* Status Content */}
      <div className="flex flex-col items-center px-6 -mt-4 relative z-10">
        
        <div className="flex flex-col items-center justify-center pt-2">
          <p className="text-slate-400 font-medium text-sm mb-1">
            Hi, {userName || 'User'}
          </p>
          <h1 className="text-2xl font-bold text-slate-800 mb-8 text-center leading-tight max-w-sm px-4">
            {getTranslatedCategory(status?.greeting)}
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
