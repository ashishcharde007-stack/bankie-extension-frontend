import { useState, useEffect } from 'react';
import { useAuth } from './popup/hooks/useAuth';
import Header from './popup/components/Header';
import SignInView from './popup/views/SignInView';
import ComposeView from './popup/views/ComposeView';
import TemplatesView from './popup/views/TemplatesView';
import ResumeView from './popup/views/ResumeView';

export default function App() {
  const { user, isSignedIn, signIn, signOut, loading } = useAuth();
  const [currentView, setCurrentView] = useState('compose');

  // Handle unauthorized event from useApi
  useEffect(() => {
    const handleUnauthorized = () => {
      signOut();
      setCurrentView('signin');
    };
    window.addEventListener('unauthorized', handleUnauthorized);
    return () => window.removeEventListener('unauthorized', handleUnauthorized);
  }, [signOut]);

  if (loading) {
    return (
      <div className="w-[380px] h-[580px] flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="w-[380px] h-[580px] overflow-y-auto bg-gray-50">
        <SignInView onSignIn={signIn} />
      </div>
    );
  }

  return (
    <div className="w-[380px] h-[580px] flex flex-col bg-gray-50 overflow-hidden">
      <Header 
        user={user} 
        onSignOut={signOut} 
        onViewChange={setCurrentView} 
      />
      
      <main className="flex-1 overflow-y-auto">
        {currentView === 'compose' && <ComposeView onViewChange={setCurrentView} />}
        {currentView === 'templates' && <TemplatesView onViewChange={setCurrentView} />}
        {currentView === 'resumes' && <ResumeView onViewChange={setCurrentView} />}
      </main>
      
      <footer className="p-3 bg-white border-t border-gray-100 text-center">
        <p className="text-[10px] text-gray-400 font-medium">
          Bankie Email Extension v1.0.0 • Built for Job Seekers
        </p>
      </footer>
    </div>
  );
}
