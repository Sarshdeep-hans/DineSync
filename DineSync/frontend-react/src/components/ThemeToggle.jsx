import { useTheme } from '../context/ThemeContext';

// Reusable button that switches between light and dark mode
const ThemeToggle = () => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="btn btn-outline"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle light and dark mode"
    >
      {isDark ? '☀️ Light' : '🌙 Dark'}
    </button>
  );
};

export default ThemeToggle;
