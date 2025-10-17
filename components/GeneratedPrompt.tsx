import React, { useState } from 'react';
import ClipboardIcon from './icons/ClipboardIcon';
import CheckIcon from './icons/CheckIcon';

interface GeneratedPromptProps {
  indonesianPrompt: string;
  onIndonesianPromptChange: (value: string) => void;
  englishPrompt: string;
  isLoading: boolean;
  error: string;
}

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        if (!textToCopy) return;
        navigator.clipboard.writeText(textToCopy);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="absolute top-3 right-3 p-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition duration-200 disabled:opacity-50"
            aria-label="Salin prompt"
            disabled={!textToCopy}
        >
            {isCopied ? (
                <CheckIcon className="w-5 h-5 text-green-500" />
            ) : (
                <ClipboardIcon className="w-5 h-5 text-gray-500" />
            )}
        </button>
    );
};


const GeneratedPrompt: React.FC<GeneratedPromptProps> = ({ indonesianPrompt, onIndonesianPromptChange, englishPrompt, isLoading, error }) => {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 h-full flex flex-col space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900 border-b-2 border-pink-500 pb-2 mb-4">Hasil Prompt</h2>
        <div className="relative">
          <label htmlFor="indonesian-prompt" className="block text-sm font-medium text-gray-600 mb-1">Indonesia (Dapat Diedit)</label>
          <textarea
            id="indonesian-prompt"
            value={indonesianPrompt}
            onChange={(e) => onIndonesianPromptChange(e.target.value)}
            className="w-full bg-gray-100 rounded-lg p-4 min-h-[150px] text-gray-800 whitespace-pre-wrap text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
            placeholder="Prompt Bahasa Indonesia akan muncul di sini..."
          />
          <CopyButton textToCopy={indonesianPrompt} />
        </div>
      </div>
      
      <div>
        <div className="relative">
          <label htmlFor="english-prompt" className="block text-sm font-medium text-gray-600 mb-1">Final (Inggris)</label>
          <div
            id="english-prompt"
            className="w-full bg-gray-100 rounded-lg p-4 min-h-[150px] text-gray-800 whitespace-pre-wrap text-base leading-relaxed"
          >
            {isLoading && <span className="text-gray-500 animate-pulse">Menerjemahkan ke Bahasa Inggris...</span>}
            {error && <span className="text-red-600">{error}</span>}
            {!isLoading && !error && (englishPrompt || <span className="text-gray-500">Prompt final Bahasa Inggris akan muncul di sini...</span>)}
          </div>
          {!isLoading && <CopyButton textToCopy={englishPrompt} />}
        </div>
      </div>
    </div>
  );
};

export default GeneratedPrompt;