
import React, { useState } from 'react';
import LoginForm from './components/LoginForm';
import CardGenerator from './components/CardGenerator';
import './App.css';

function App() {
  const [sessionId, setSessionId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (email, password) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      
      if (response.ok) {
        setSessionId(data.sessionId);
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (error) {
      return { success: false, error: 'Network error' };
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setSessionId(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>iRacing First Win</h1>
        <p>Generate beautiful social cards for your racing achievements</p>
      </header>

      <main className="app-main">
        {!sessionId ? (
          <LoginForm onLogin={handleLogin} isLoading={isLoading} />
        ) : (
          <CardGenerator sessionId={sessionId} onLogout={handleLogout} />
        )}
      </main>

      <footer className="app-footer">
        <p>Powered by iRacing Data API • Member #1290750</p>
      </footer>
    </div>
  );
}

export default App;
