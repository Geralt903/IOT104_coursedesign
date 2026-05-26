import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Check, User, Heart, Settings as SettingsIcon, Sparkles, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const UserSettingsModal = ({ isOpen, onClose, initialSettings, onSave }) => {
  const { t, lang, setLang } = useLanguage();
  const [currentView, setCurrentView] = useState('main'); // 'main', 'personal', 'sleep', 'language'

  // Global settings state
  const [formData, setFormData] = useState(initialSettings || {
    name: 'Junyue',
    height: '175',
    weight: '65',
    gender: 'male',
    posture: 'supine',
    mattress: 'medium',
    quilt: 'medium',
  });

  // Picker Modal State
  const [pickerConfig, setPickerConfig] = useState(null);
  const [pickerValue, setPickerValue] = useState('');

  useEffect(() => {
    if (initialSettings) {
      setFormData(initialSettings);
    }
  }, [initialSettings]);

  if (!isOpen) return null;

  const handleSaveAll = () => {
    if (onSave) onSave(formData);
    onClose();
    setTimeout(() => setCurrentView('main'), 300); // Reset after closing animation
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => setCurrentView('main'), 300);
  };

  const openPicker = (config) => {
    setPickerValue(formData[config.field] || '');
    setPickerConfig(config);
  };

  const savePicker = () => {
    setFormData((prev) => ({ ...prev, [pickerConfig.field]: pickerValue }));
    setPickerConfig(null);
  };

  // Helper for rendering list items in Main Menu
  const ListItem = ({ icon: Icon, title, onClick, value }) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors active:bg-slate-100"
    >
      <div className="flex items-center gap-3">
        {Icon && <Icon className="w-5 h-5 text-slate-800" />}
        <span className="text-[15px] font-medium text-slate-800">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        {value && <span className="text-[15px] text-slate-400 font-medium">{value}</span>}
        <ChevronRight className="w-5 h-5 text-slate-300" />
      </div>
    </button>
  );

  // Helper for rendering sub-menu items
  const SubListItem = ({ title, value, onClick }) => (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors active:bg-slate-100"
    >
      <span className="text-[15px] font-medium text-slate-800">{title}</span>
      <div className="flex items-center gap-2">
        <span className="text-[15px] font-bold text-slate-800">{value}</span>
        <ChevronRight className="w-5 h-5 text-slate-300" />
      </div>
    </button>
  );

  // VIEWS
  const renderMainView = () => (
    <div className="flex flex-col h-full bg-slate-50 overflow-y-auto pb-8 custom-scrollbar">
      {/* Top Header */}
      <div className="flex justify-end p-4">
        <button onClick={handleClose} className="p-2 bg-slate-200/50 hover:bg-slate-200 rounded-full text-slate-600 transition-colors">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      
      <div className="flex flex-col items-center px-6 pb-6">
        <div className="relative">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <User className="w-12 h-12 text-blue-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{formData.name || 'User'}</h2>
      </div>

      <div className="px-4 space-y-6">
        {/* Personalization Section */}
        <div>
          <h3 className="text-[13px] font-medium text-slate-400 mb-2 ml-4">{t('personalization')}</h3>
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
            <ListItem 
              icon={User} 
              title={t('personalDetails')} 
              onClick={() => setCurrentView('personal')} 
            />
            <div className="h-[1px] bg-slate-50 ml-12"></div>
            <ListItem 
              icon={Heart} 
              title={t('sleepHabits')} 
              onClick={() => setCurrentView('sleep')} 
            />
          </div>
        </div>

        {/* Settings Section */}
        <div>
          <h3 className="text-[13px] font-medium text-slate-400 mb-2 ml-4">{t('systemSettings')}</h3>
          <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
            <ListItem 
              icon={Globe} 
              title={t('languageOptions')} 
              onClick={() => setCurrentView('language')} 
              value={lang === 'zh' ? '中文' : 'English'}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderPersonalDetailsView = () => (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex items-center p-4">
        <button onClick={() => setCurrentView('main')} className="p-2 -ml-2 hover:bg-slate-200/50 rounded-xl flex items-center gap-1 font-medium transition-colors">
          <ChevronLeft className="w-6 h-6 text-slate-800" />
        </button>
        <h2 className="text-base font-bold text-slate-800 mx-auto -translate-x-4">{t('personalDetails')}</h2>
      </div>
      
      <div className="flex flex-col items-center mt-4 mb-8">
        <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center shadow-sm">
          <User className="w-12 h-12 text-blue-600" />
        </div>
      </div>

      <div className="px-4">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
          <SubListItem 
            title={t('username')} 
            value={formData.name} 
            onClick={() => openPicker({ field: 'name', title: t('username'), type: 'input' })} 
          />
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <SubListItem 
            title={t('gender')} 
            value={formData.gender === 'male' ? t('male') : formData.gender === 'female' ? t('female') : formData.gender} 
            onClick={() => openPicker({ 
              field: 'gender', title: t('gender'), type: 'select', 
              options: [{ label: t('male'), value: 'male' }, { label: t('female'), value: 'female' }] 
            })} 
          />
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <SubListItem 
            title={t('height')} 
            value={`${formData.height} cm`} 
            onClick={() => openPicker({ field: 'height', title: t('height'), type: 'number', suffix: 'cm' })} 
          />
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <SubListItem 
            title={t('weight')} 
            value={`${formData.weight} kg`} 
            onClick={() => openPicker({ field: 'weight', title: t('weight'), type: 'number', suffix: 'kg' })} 
          />
        </div>
      </div>
    </div>
  );

  const renderSleepHabitsView = () => (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex items-center p-4">
        <button onClick={() => setCurrentView('main')} className="p-2 -ml-2 hover:bg-slate-200/50 rounded-xl flex items-center gap-1 font-medium transition-colors">
          <ChevronLeft className="w-6 h-6 text-slate-800" />
        </button>
        <h2 className="text-base font-bold text-slate-800 mx-auto -translate-x-4">{t('sleepHabits')}</h2>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
          <SubListItem 
            title={t('posture')} 
            value={t(formData.posture)} 
            onClick={() => openPicker({ 
              field: 'posture', title: t('posture'), type: 'select', 
              options: [{ label: t('supine'), value: 'supine' }, { label: t('lateral'), value: 'lateral' }, { label: t('prone'), value: 'prone' }] 
            })} 
          />
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <SubListItem 
            title={t('mattressType')} 
            value={t(formData.mattress)} 
            onClick={() => openPicker({ 
              field: 'mattress', title: t('mattressType'), type: 'select', 
              options: [{ label: t('soft'), value: 'soft' }, { label: t('medium'), value: 'medium' }, { label: t('hard'), value: 'hard' }] 
            })} 
          />
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <SubListItem 
            title={t('quiltThickness')} 
            value={formData.quilt === 'medium' ? t('quiltMedium') : t(formData.quilt)} 
            onClick={() => openPicker({ 
              field: 'quilt', title: t('quiltThickness'), type: 'select', 
              options: [{ label: t('thin'), value: 'thin' }, { label: t('quiltMedium'), value: 'medium' }, { label: t('thick'), value: 'thick' }] 
            })} 
          />
        </div>
      </div>
    </div>
  );

  const renderLanguageView = () => (
    <div className="flex flex-col h-full bg-slate-50">
      <div className="flex items-center p-4">
        <button onClick={() => setCurrentView('main')} className="p-2 -ml-2 hover:bg-slate-200/50 rounded-xl flex items-center gap-1 font-medium transition-colors">
          <ChevronLeft className="w-6 h-6 text-slate-800" />
        </button>
        <h2 className="text-base font-bold text-slate-800 mx-auto -translate-x-4">{t('languageOptions')}</h2>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
          <button 
            onClick={() => setLang('en')}
            className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
          >
            <span className={`text-[16px] font-medium ${lang === 'en' ? 'text-slate-900' : 'text-slate-600'}`}>{t('english')}</span>
            {lang === 'en' && <Check className="w-5 h-5 text-blue-500" strokeWidth={3} />}
          </button>
          <div className="h-[1px] bg-slate-50 ml-4"></div>
          <button 
            onClick={() => setLang('zh')}
            className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors"
          >
            <span className={`text-[16px] font-medium ${lang === 'zh' ? 'text-slate-900' : 'text-slate-600'}`}>{t('chinese')}</span>
            {lang === 'zh' && <Check className="w-5 h-5 text-blue-500" strokeWidth={3} />}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 backdrop-blur-sm transition-opacity">
      <div className="w-full h-[95vh] max-w-md bg-slate-50 rounded-t-[2.5rem] shadow-2xl overflow-hidden flex flex-col relative">
        
        {/* Dynamic View Rendering */}
        <div className="flex-1 overflow-hidden relative">
          <div className={`absolute inset-0 transition-transform duration-300 ${currentView === 'main' ? 'translate-x-0' : '-translate-x-full'}`}>
            {renderMainView()}
          </div>
          <div className={`absolute inset-0 transition-transform duration-300 bg-slate-50 ${currentView === 'personal' ? 'translate-x-0' : 'translate-x-full'}`}>
            {renderPersonalDetailsView()}
          </div>
          <div className={`absolute inset-0 transition-transform duration-300 bg-slate-50 ${currentView === 'sleep' ? 'translate-x-0' : 'translate-x-full'}`}>
            {renderSleepHabitsView()}
          </div>
          <div className={`absolute inset-0 transition-transform duration-300 bg-slate-50 ${currentView === 'language' ? 'translate-x-0' : 'translate-x-full'}`}>
            {renderLanguageView()}
          </div>
        </div>

        {/* Global Action Footer */}
        {currentView !== 'main' && currentView !== 'language' && (
          <div className="p-6 bg-slate-50 border-t border-slate-200/60 flex gap-4 absolute bottom-0 left-0 right-0 z-10 pb-8">
            <button type="button" onClick={handleSaveAll} className="w-full py-4 bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-colors">
              {t('saveSettings')}
            </button>
          </div>
        )}
      </div>

      {/* Picker Modal Overlay */}
      {pickerConfig && (
        <div 
          className="absolute inset-0 z-50 flex items-end justify-center p-4 pb-8 bg-slate-900/20 backdrop-blur-sm transition-opacity"
          onClick={() => setPickerConfig(null)}
        >
          <div 
            className="w-full max-w-sm bg-slate-50 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom-8 fade-in duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-8 flex flex-col items-center">
              {/* Decorative Icon */}
              <div className="w-16 h-16 bg-gradient-to-tr from-blue-400 to-indigo-500 rounded-2xl flex items-center justify-center mb-4 rotate-12 shadow-md">
                <Sparkles className="w-8 h-8 text-white -rotate-12" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-6">{pickerConfig.title}</h3>
              
              <div className="w-full">
                {pickerConfig.type === 'select' ? (
                  <div className="flex flex-col gap-2 w-full">
                    {pickerConfig.options.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => setPickerValue(opt.value)}
                        className={`w-full flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${pickerValue === opt.value ? 'border-blue-500 bg-blue-50' : 'border-transparent bg-white hover:bg-slate-100'}`}
                      >
                        <span className={`font-medium ${pickerValue === opt.value ? 'text-blue-600' : 'text-slate-700'}`}>{opt.label}</span>
                        {pickerValue === opt.value && <div className="w-4 h-4 rounded-full border-4 border-blue-500 bg-white"></div>}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="relative">
                    <input 
                      type={pickerConfig.type} 
                      value={pickerValue} 
                      onChange={(e) => setPickerValue(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-2xl px-5 py-4 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all font-bold text-slate-800 text-center text-lg [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      autoFocus
                    />
                    {pickerConfig.suffix && (
                      <span className="absolute right-5 top-1/2 -translate-y-1/2 font-medium text-slate-400">{pickerConfig.suffix}</span>
                    )}
                  </div>
                )}
              </div>

              <div className="w-full mt-8">
                <button 
                  onClick={savePicker} 
                  className="w-full py-4 bg-blue-500 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/20 hover:bg-blue-600 transition-colors"
                >
                  {t('saveSettings')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserSettingsModal;
