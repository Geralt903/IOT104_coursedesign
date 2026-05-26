import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ComfortChart from './components/ComfortChart';
import DataGrid from './components/DataGrid';
import UserSettingsModal from './components/UserSettingsModal';
import { useLanguage } from './contexts/LanguageContext';
import { User, Moon } from 'lucide-react';
import { fetchComfortData } from './services/api';

function App() {
  const { t } = useLanguage();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // User settings state
  const [settings, setSettings] = useState({
    name: 'Junyue',
    height: '175',
    weight: '65',
    gender: 'male',
    posture: 'supine',
    mattress: 'medium',
    quilt: 'medium',
  });

  // Real data state
  const [hasStarted, setHasStarted] = useState(false); 
  const [chartData, setChartData] = useState([]);
  const [limits, setLimits] = useState({ optimal: 0.5, acceptable: 1.0 });
  const [currentSensorData, setCurrentSensorData] = useState({
    envTemp: '--',
    envHumidity: '--',
    coreTemp: '--',
    backTemp: '--'
  });
  const [headerStatus, setHeaderStatus] = useState({
    greeting: 'Sleep Well',
    targetTemp: '26'
  });
  
  // Real-time polling
  useEffect(() => {
    let isMounted = true;

    const pollData = async () => {
      try {
        const data = await fetchComfortData(settings);
        if (!isMounted) return;

        // Check if hardware has sent valid data yet
        if (data.message === "数据不足" || data.QL === undefined) {
          setHasStarted(false);
          return;
        }

        setHasStarted(true);

        // Update boundaries
        setLimits({
          optimal: data.limit_2 * (1.3 / 3.24),
          acceptable: data.limit_2
        });

        // Update sensor display
        setCurrentSensorData({
          envTemp: data.env_temp,
          envHumidity: data.humidity,
          coreTemp: data.core_temp,
          backTemp: data.back_temp
        });

        // Update header status (Greeting & AC Target)
        setHeaderStatus({
          greeting: data.category,
          targetTemp: data.ac_target_temp !== undefined ? data.ac_target_temp : '26'
        });

        // Update chart array (keep last 10 points)
        setChartData(prev => {
          const newData = [...prev, { time: Date.now(), load: data.QL }];
          if (newData.length > 10) newData.shift();
          return newData;
        });
      } catch (error) {
        console.error("Failed to fetch data from backend", error);
      }
    };

    // Poll every 2 seconds
    pollData();
    const interval = setInterval(pollData, 2000);
    
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [hasStarted, settings]);

  const handleSaveSettings = (data) => {
    setSettings(data);
    // TODO: Integrate with backend API using updateUserSettings
  };

  return (
    <div className="min-h-screen bg-slate-200/50 flex justify-center selection:bg-brand-mint selection:text-slate-900">
      {/* Mobile emulator container on desktop */}
      <div className="w-full max-w-md bg-brand-bg min-h-screen shadow-2xl relative flex flex-col overflow-x-hidden">
        
        {hasStarted ? (
          <>
            <Header 
              onOpenSettings={() => setIsSettingsOpen(true)} 
              userName={settings.name} 
              status={headerStatus} 
            />
            
            <div className="flex-1 overflow-y-auto pb-10">
              <ComfortChart 
                data={chartData} 
                optimalLimit={limits.optimal} 
                acceptableLimit={limits.acceptable} 
              />
              
              <DataGrid data={currentSensorData} />
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="absolute top-6 right-6 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center shadow-sm hover:bg-blue-200 transition-colors"
            >
              <User className="w-6 h-6 text-blue-600" />
            </button>
            <div className="w-40 h-40 mb-8 bg-slate-100 rounded-[3rem] flex items-center justify-center shadow-inner">
              <Moon className="w-16 h-16 text-indigo-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3 tracking-tight">{t('systemStandby')}</h2>
            <p className="text-slate-500 font-medium leading-relaxed px-4 whitespace-pre-line">
              {t('standbyDesc')}
            </p>
          </div>
        )}

      </div>
      
      <UserSettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        initialSettings={settings}
        onSave={handleSaveSettings}
      />
    </div>
  );
}

export default App;
