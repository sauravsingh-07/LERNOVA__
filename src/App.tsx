import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { FocusModeOverlay } from './components/FocusModeOverlay';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearningStudioPage } from './pages/LearningStudioPage';
import { PDFReaderPage } from './pages/PDFReaderPage';
import { TTSReaderPage } from './pages/TTSReaderPage';
import { MultilingualPage } from './pages/MultilingualPage';
import { AITutorPage } from './pages/AITutorPage';
import { SmartQuizPage } from './pages/SmartQuizPage';
import { ImageExplainPage } from './pages/ImageExplainPage';
import { ProgressPage } from './pages/ProgressPage';
import { SettingsPage } from './pages/SettingsPage';

const WorkspaceRouter: React.FC = () => {
  const { activePage } = useApp();

  if (activePage === 'landing') return <LandingPage />;
  if (activePage === 'auth') return <AuthPage />;

  let content: React.ReactNode;
  switch (activePage) {
    case 'dashboard':
      content = <DashboardPage />;
      break;
    case 'studio':
      content = <LearningStudioPage />;
      break;
    case 'pdf':
      content = <PDFReaderPage />;
      break;
    case 'tts':
      content = <TTSReaderPage />;
      break;
    case 'multilingual':
      content = <MultilingualPage />;
      break;
    case 'tutor':
      content = <AITutorPage />;
      break;
    case 'quiz':
      content = <SmartQuizPage />;
      break;
    case 'image':
      content = <ImageExplainPage />;
      break;
    case 'progress':
      content = <ProgressPage />;
      break;
    case 'settings':
      content = <SettingsPage />;
      break;
    default:
      content = <DashboardPage />;
  }

  return <AppShell>{content}</AppShell>;
};

export default function App() {
  return (
    <AppProvider>
      <WorkspaceRouter />
      <FocusModeOverlay />
      <ToastContainer />
    </AppProvider>
  );
}
