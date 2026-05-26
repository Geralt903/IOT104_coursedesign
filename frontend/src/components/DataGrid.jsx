import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const DataCard = ({ title, value, unit, colorClass = "bg-white border-slate-100" }) => (
  <div className={`p-5 rounded-[2rem] shadow-sm border flex flex-col justify-between ${colorClass}`}>
    <span className="text-xs text-slate-500 font-medium mb-3">{title}</span>
    <div className="flex items-baseline gap-1">
      <span className="text-2xl font-bold text-slate-800">{value}</span>
      <span className="text-xs font-semibold text-slate-400">{unit}</span>
    </div>
  </div>
);

const DataGrid = ({ data }) => {
  const { t } = useLanguage();
  const defaultData = {
    envTemp: '--',
    envHumidity: '--',
    coreTemp: '--',
    backTemp: '--',
    ...data
  };

  return (
    <div className="px-6 mb-12">
      <h3 className="text-slate-800 font-bold text-base mb-4 px-2">{t('environmentPhysiology')}</h3>
      <div className="grid grid-cols-2 gap-3">
        <DataCard title={t('envTemp')} value={defaultData.envTemp} unit="°C" />
        <DataCard title={t('envHumidity')} value={defaultData.envHumidity} unit="%" colorClass="bg-blue-50/50 border-blue-100/50" />
        <DataCard title={t('coreTemp')} value={defaultData.coreTemp} unit="°C" colorClass="bg-orange-50/50 border-orange-100/50" />
        <DataCard title={t('backTemp')} value={defaultData.backTemp} unit="°C" />
      </div>
    </div>
  );
};

export default DataGrid;
