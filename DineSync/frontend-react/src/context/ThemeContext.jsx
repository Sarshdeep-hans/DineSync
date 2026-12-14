import { createContext, useContext, useEffect, useState } from 'react';

// 1. Create the context that will hold the current theme ("light" or "dark")
const ThemeContext = createContext(null);

// Read the saved theme from localStorage, default to "light"
const getSavedTheme = () => localStorage.getItem('dinesync_theme') || 'light';

// 2. Provider component: keeps the theme in state and shares it with the whole app
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(getSavedTheme);

  // Side effect: whenever the theme changes, update the <html> tag and save the choice.
  // Tailwind's dark: classes (and the .dark rules in index.css) apply when <html> has class="dark".
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('dinesync_theme', theme);
  }, [theme]);

  // Switch between the two themes
  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  const value = { theme, isDark: theme === 'dark', toggleTheme };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// 3. Custom hook so components can write: const { isDark, toggleTheme } = useTheme();
export const useTheme = () => useContext(ThemeContext);
