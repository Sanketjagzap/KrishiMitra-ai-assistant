import React from 'react';
import ReactDOM from 'react-dom/client';
import {
  applyGoogleTranslateLanguage,
  getGoogleTranslateEnabled,
  getSavedLanguagePreference,
  loadGoogleTranslateScript,
  patchDomForGoogleTranslate,
} from './services/googleTranslate';
import App from './App';
import './index.css';

// Guard React DOM reconciliation against Google Translate <font> node wrapping
patchDomForGoogleTranslate();

// Preload Google Translate widget silently so switching languages feels instant
loadGoogleTranslateScript();
const savedLang = getSavedLanguagePreference();
const gtEnabled = getGoogleTranslateEnabled();
if (gtEnabled && (savedLang === 'hi' || savedLang === 'mr')) {
  applyGoogleTranslateLanguage(savedLang, true);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
