import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

const CREDENTIALS = {
  email: 'example@gmail.com',
  password: 'pass',
};

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => sessionStorage.getItem('crm_auth') === 'true'
  );

  function login(email, password) {
    if (email === CREDENTIALS.email && password === CREDENTIALS.password) {
      sessionStorage.setItem('crm_auth', 'true');
      setIsLoggedIn(true);
      return true;
    }
    return false;
  }

  function logout() {
    sessionStorage.removeItem('crm_auth');
    setIsLoggedIn(false);
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
