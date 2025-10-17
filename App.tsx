import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import type { PromptStructure } from './types';
import {
  TIME_OPTIONS,
  CAMERA_MOVEMENTS,
  LIGHTING_OPTIONS,
  VIDEO_STYLES,
  MOOD_OPTIONS,
} from './constants';
import PromptInput from './components/PromptInput';
import PromptSelector from './components/PromptSelector';
import GeneratedPrompt from './components/GeneratedPrompt';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<PromptStructure>({
    subject: 'Seekor kucing oranye',
    action: 'duduk di ambang jendela',
    expression: 'menatap dengan rasa ingin tahu',
    setting: 'di sebuah apartemen yang nyaman di kota Paris',
    time: 'Sore hari (Afternoon)',
    cameraMovement: 'Dolly in (Mendekat)',
    lighting: 'Golden hour (Cahaya keemasan)',
    videoStyle: 'Cinematic (Sinematik)',
    videoMood: 'Tenang (Calm)',
    sound: 'Lagu lo-fi yang menenangkan dan suara hujan rintik-rintik',
    spokenLine: '',
    details: 'partikel debu menari di bawah sinar matahari, uap naik dari cangkir teh di dekatnya',
  });
  const [generatedIndonesianPrompt, setGeneratedIndonesianPrompt] = useState<string>('');
  const [generatedEnglishPrompt, setGeneratedEnglishPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleInputChange = (field: keyof PromptStructure, value: string) => {
    setPrompt(prev => ({ ...prev, [field]: value }));
  };

  const generatePrompt = async () => {
    setIsLoading(true);
    setError('');
    setGeneratedEnglishPrompt('');

    // 1. Construct detailed Indonesian prompt
    const {
      subject, action, expression, setting, time, cameraMovement,
      lighting, videoStyle, videoMood, sound, spokenLine, details
    } = prompt;

    const indonesianPrompt = [
      cameraMovement ? `${cameraMovement.split(' (')[0]}, ` : '',
      videoStyle ? `${videoStyle.split(' (')[0]} style. ` : '',
      `Sebuah video dari ${subject}`,
      action ? ` yang sedang ${action}` : '',
      expression ? ` dengan ekspresi ${expression}` : '',
      setting ? `. Video ini berlatar di ${setting}` : '',
      time ? ` pada waktu ${time.split(' (')[1].replace(')','')}` : '',
      `. Pencahayaan ${lighting.split(' (')[0].toLowerCase()}`,
      videoMood ? ` menciptakan suasana yang ${videoMood.split(' (')[0].toLowerCase()}` : '',
      `.`,
      details ? ` Detail tambahan: ${details}.` : '',
      sound ? ` Terdengar suara ${sound}.` : '',
      spokenLine ? ` Terdengar dialog: "${spokenLine}"` : ''
    ].join('').replace(/ \./g, '.').replace(/, \./g, '.').replace(/  +/g, ' ').trim();
    
    setGeneratedIndonesianPrompt(indonesianPrompt);

    // 2. Translate to English using Gemini API
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let promptForTranslation = indonesianPrompt;
      const placeholder = "---DIALOG_PLACEHOLDER---";

      if (spokenLine) {
        promptForTranslation = indonesianPrompt.replace(`"${spokenLine}"`, placeholder);
      }
      
      const geminiPrompt = `Translate the following Indonesian video prompt into a fluent, detailed, and cinematic English prompt. Do not translate the placeholder "${placeholder}" if it exists. Just keep it as is.\n\nIndonesian Prompt: "${promptForTranslation}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: geminiPrompt,
         config: {
            temperature: 0.5,
        },
      });

      let englishResult = response.text.trim();

      if (spokenLine) {
        englishResult = englishResult.replace(placeholder, `"${spokenLine}"`);
      }
      
      // Final cleanup
      englishResult = englishResult.replace(/^"|"$/g, ''); // Remove surrounding quotes if any
      setGeneratedEnglishPrompt(englishResult);

    } catch (err) {
      console.error(err);
      setError('Failed to generate English translation. Please check your API key and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetPrompt = () => {
    setPrompt({
      subject: '', action: '', expression: '', setting: '',
      time: '', cameraMovement: '', lighting: '', videoStyle: '',
      videoMood: '', sound: '', spokenLine: '', details: '',
    });
    setGeneratedIndonesianPrompt('');
    setGeneratedEnglishPrompt('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-blue-500">
            Veo 3 Prompt Generator
          </h1>
          <p className="mt-2 text-lg text-gray-600">Buat prompt yang sempurna untuk hasil video yang menakjubkan.</p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-lg border border-gray-200 space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 border-b-2 border-pink-500 pb-2">Komponen Prompt</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <PromptInput label="Subjek" value={prompt.subject} onChange={e => handleInputChange('subject', e.target.value)} placeholder="cth: Robot futuristik" />
              <PromptInput label="Aksi" value={prompt.action} onChange={e => handleInputChange('action', e.target.value)} placeholder="cth: berjalan di kota" />
              <PromptInput label="Ekspresi" value={prompt.expression} onChange={e => handleInputChange('expression', e.target.value)} placeholder="cth: dengan tatapan bingung" />
            </div>
            <PromptInput label="Tempat / Lingkungan" value={prompt.setting} onChange={e => handleInputChange('setting', e.target.value)} placeholder="cth: di hutan lebat yang magis" isTextarea />
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <PromptSelector label="Waktu" value={prompt.time} onChange={e => handleInputChange('time', e.target.value)} options={TIME_OPTIONS} />
              <PromptSelector label="Gerakan Kamera" value={prompt.cameraMovement} onChange={e => handleInputChange('cameraMovement', e.target.value)} options={CAMERA_MOVEMENTS} />
              <PromptSelector label="Pencahayaan" value={prompt.lighting} onChange={e => handleInputChange('lighting', e.target.value)} options={LIGHTING_OPTIONS} />
              <PromptSelector label="Gaya Video" value={prompt.videoStyle} onChange={e => handleInputChange('videoStyle', e.target.value)} options={VIDEO_STYLES} />
              <PromptSelector label="Suasana Video" value={prompt.videoMood} onChange={e => handleInputChange('videoMood', e.target.value)} options={MOOD_OPTIONS} />
            </div>
            
             <PromptInput label="Suara atau Musik" value={prompt.sound} onChange={e => handleInputChange('sound', e.target.value)} placeholder="cth: Suara ombak dan musik instrumental" />
             <PromptInput label="Kalimat yang Diucapkan" value={prompt.spokenLine} onChange={e => handleInputChange('spokenLine', e.target.value)} placeholder="cth: Kita harus pergi dari sini." />

            <PromptInput label="Detail Tambahan" value={prompt.details} onChange={e => handleInputChange('details', e.target.value)} placeholder="cth: kunang-kunang bersinar, kabut tipis" isTextarea />
            
            <div className="flex items-center justify-between pt-4">
              <button onClick={resetPrompt} className="px-6 py-3 bg-pink-600 text-white font-semibold rounded-lg shadow-md hover:bg-pink-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-opacity-75 transition duration-300 ease-in-out">
                Reset
              </button>
              <button onClick={generatePrompt} disabled={isLoading} className="px-8 py-3 bg-gradient-to-r from-pink-500 to-blue-600 text-white font-bold rounded-lg shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-75 transform hover:scale-105 transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed">
                {isLoading ? 'Menghasilkan...' : 'Generate Prompt'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-2 lg:sticky top-8 self-start">
             <GeneratedPrompt
                indonesianPrompt={generatedIndonesianPrompt}
                onIndonesianPromptChange={setGeneratedIndonesianPrompt}
                englishPrompt={generatedEnglishPrompt}
                isLoading={isLoading}
                error={error}
             />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;