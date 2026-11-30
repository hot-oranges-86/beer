import { BarrelIcon } from '../icons/BarrelIcon';
import { useTheme } from '../../context/ThemeContext';

export type ApiStatus = 'connecting' | 'connected' | 'unavailable';

interface HeaderProps {
  apiStatus: ApiStatus;
}

const apiStatusLabels: Record<ApiStatus, string> = {
  connecting: 'Łączenie z API',
  connected: 'API połączone',
  unavailable: 'API niedostępne',
};

function ThemeIcon({ isDarkMode }: { isDarkMode: boolean }) {
  return isDarkMode ? (
    <svg
      aria-hidden="true"
      className="theme-toggle__icon"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        cx="12"
        cy="12"
        r="4"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  ) : (
    <svg
      aria-hidden="true"
      className="theme-toggle__icon"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M20.2 15.1A8.4 8.4 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

export function Header({ apiStatus }: HeaderProps) {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a
          aria-label="Beczka w domu.pl — strona główna"
          className="site-brand"
          href="#"
        >
          <BarrelIcon className="h-5 w-5 shrink-0 text-primary" />
          <span className="site-brand__name">
            Beczka w domu<span className="text-primary">.pl</span>
          </span>
        </a>

        <div className="header-actions">
          <span aria-live="polite" className="api-status">
            <span
              className={`api-status__dot ${
                apiStatus === 'connected' ? 'api-status__dot--ready' : ''
              }`}
            />
            <span className="api-status__label">
              {apiStatusLabels[apiStatus]}
            </span>
          </span>
          <button
            aria-label={
              isDarkMode ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'
            }
            aria-pressed={isDarkMode}
            className="theme-toggle"
            onClick={toggleTheme}
            title={isDarkMode ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
            type="button"
          >
            <ThemeIcon isDarkMode={isDarkMode} />
            <span className="theme-toggle__label">
              {isDarkMode ? 'Ciemny' : 'Jasny'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
