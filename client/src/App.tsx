import React, { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { useSystemHealth } from './hooks/useSystemHealth';
import { AssistantPage } from './pages/AssistantPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  applyGoogleTranslateLanguage,
  getGoogleTranslateEnabled,
  getSavedLanguagePreference,
  saveLanguagePreference,
  setGoogleTranslateEnabled,
} from './services/googleTranslate';
import { LanguagePreference, NavSection } from './types';

export const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [language, setLanguage] = useState<LanguagePreference>(() =>
    getSavedLanguagePreference()
  );
  const [translateUi, setTranslateUi] = useState<boolean>(() =>
    getGoogleTranslateEnabled()
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);

  const { health, error: healthError, refresh: refreshHealth } = useSystemHealth();
  const aiConfigured = Boolean(health?.ai.configured);

  const handleLanguageChange = useCallback(
    (lang: LanguagePreference) => {
      setLanguage(lang);
      saveLanguagePreference(lang);
      applyGoogleTranslateLanguage(lang, translateUi);
    },
    [translateUi]
  );

  const handleToggleTranslateUi = useCallback(
    (enabled: boolean) => {
      setTranslateUi(enabled);
      setGoogleTranslateEnabled(enabled);
      applyGoogleTranslateLanguage(language, enabled);
    },
    [language]
  );

  const handleQuickPrompt = useCallback((prompt: string) => {
    setQueuedPrompt(prompt);
    setActiveSection('assistant');
  }, []);

  const consumePrompt = useCallback(() => {
    setQueuedPrompt(null);
  }, []);

  return (
    <div className="flex min-h-[100dvh] w-full max-w-full overflow-x-clip">
      <Sidebar
        active={activeSection}
        onSelect={setActiveSection}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          language={language}
          onLanguageChange={handleLanguageChange}
          translateUi={translateUi}
          onToggleTranslateUi={handleToggleTranslateUi}
          health={health}
          healthError={healthError}
          onRefreshHealth={refreshHealth}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-3 sm:p-5 lg:p-6 pb-24 md:pb-6">
          {activeSection === 'dashboard' && (
            <DashboardPage
              onNavigate={setActiveSection}
              onQuickPrompt={handleQuickPrompt}
              aiConfigured={aiConfigured}
            />
          )}
          {activeSection === 'assistant' && (
            <AssistantPage
              language={language}
              onLanguageChange={handleLanguageChange}
              aiConfigured={aiConfigured}
              initialPrompt={queuedPrompt}
              onConsumeInitialPrompt={consumePrompt}
            />
          )}
          {activeSection === 'reports' && (
            <ReportsPage globalLanguage={language} aiConfigured={aiConfigured} />
          )}
          {activeSection === 'knowledge' && <KnowledgePage />}
          {activeSection === 'history' && <HistoryPage />}
          {activeSection === 'settings' && (
            <SettingsPage
              health={health}
              healthError={healthError}
              onRefresh={refreshHealth}
              language={language}
              onLanguageChange={handleLanguageChange}
              translateUi={translateUi}
              onToggleTranslateUi={handleToggleTranslateUi}
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
