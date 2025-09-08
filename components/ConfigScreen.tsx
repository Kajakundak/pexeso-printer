// src/components/ConfigScreen.tsx

import React, { ChangeEvent } from 'react';
import type { ConfigOptions } from '../types'; // Make sure your types file is correctly referenced

interface ConfigScreenProps {
    config: ConfigOptions;
    onConfigChange: (config: ConfigOptions) => void;
    onContinue: () => void;
}

const ConfigScreen: React.FC<ConfigScreenProps> = ({ config, onConfigChange, onContinue }) => {
  const handleConfigChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    // Ensure numeric inputs are stored as numbers
    const isNumeric = ['cols', 'rows', 'startNumber'].includes(name);
    onConfigChange({ ...config, [name]: isNumeric ? parseInt(value, 10) || 0 : value });
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-slate-800 p-8 rounded-xl shadow-lg">
      <h2 className="text-xl font-bold mb-1 text-center">1. Choose Your Format</h2>
      <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 text-center">Select the layout for your Pexeso cards.</p>
      <div className="space-y-4">
        <div>
          <label htmlFor="cols" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Columns on Page</label>
          <input type="number" name="cols" id="cols" min="2" max="10" value={config.cols} onChange={handleConfigChange} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
        </div>
        <div>
          <label htmlFor="rows" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Rows on Page</label>
          <input type="number" name="rows" id="rows" min="2" max="10" value={config.rows} onChange={handleConfigChange} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
        </div>
        {/* THIS IS THE NEW INPUT FIELD */}
        <div>
          <label htmlFor="startNumber" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Start Numbering From</label>
          <input type="number" name="startNumber" id="startNumber" min="1" value={config.startNumber} onChange={handleConfigChange} className="mt-1 block w-full rounded-md border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm" />
        </div>
      </div>
      <div className="mt-8">
        <button onClick={onContinue} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          Next: Upload Photos
        </button>
      </div>
    </div>
  );
};

export default ConfigScreen;