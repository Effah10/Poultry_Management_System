'use client';

import { useLanguage } from '../contexts/LanguageContext';
import { GlobeAltIcon } from '@heroicons/react/24/outline';

export default function LanguageIndicator() {
  const { currentLanguage } = useLanguage();

  return (
    <div className="flex items-center space-x-2 text-sm text-gray-600">
      <GlobeAltIcon className="w-4 h-4" />
      <span>{currentLanguage.flag} {currentLanguage.nativeName}</span>
    </div>
  );
}
