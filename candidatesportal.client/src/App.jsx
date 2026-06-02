import { useState } from 'react';
import Login from './components/Login/Login';
import Candidates from './components/Candidates/Candidates';
import './App.css';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        localStorage.clear();
        setIsAuthenticated(false);
    };

    if (isAuthenticated) {
        return <Candidates onLogout={handleLogout} />;
    }

    return <Login onLoginSuccess={handleLoginSuccess} />;
}

export default App;