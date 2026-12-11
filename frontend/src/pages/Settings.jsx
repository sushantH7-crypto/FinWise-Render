
import { useEffect, useState } from 'react';
import '../styles/settings.css';

const defaultSettings = {
  currency: 'INR',
  language: 'English',
  emailNotifications: true,
  budgetAlerts: true,
  transactionAlerts: true,
  monthlyReports: false,
  appearance: 'Light',
  privacyMode: false,
};

function applyTheme(theme) {
  document.body.classList.toggle(
    'dark-theme',
    theme === 'Dark'
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      type="button"
      className={`fin-toggle ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span />
    </button>
  );
}

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('finwise-settings');

      if (saved) {
        const parsed = {
          ...defaultSettings,
          ...JSON.parse(saved),
          language: 'English',
        };

        setSettings(parsed);
        applyTheme(parsed.appearance);
      } else {
        applyTheme('Light');
      }
    } catch (error) {
      console.error('Settings loading error:', error);
      applyTheme('Light');
    }
  }, []);

  const updateSetting = (name, value) => {
    setSettings((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === 'appearance') {
      applyTheme(value);
    }

    setMessage('');
  };

  const saveSettings = () => {
    try {
      const updatedSettings = {
        ...settings,
        language: 'English',
      };

      localStorage.setItem(
        'finwise-settings',
        JSON.stringify(updatedSettings)
      );

      setSettings(updatedSettings);
      applyTheme(updatedSettings.appearance);

      setMessage(
        'Your settings have been saved successfully.'
      );
    } catch (error) {
      console.error('Settings saving error:', error);

      setMessage(
        'Unable to save settings. Please try again.'
      );
    }
  };

  const resetSettings = () => {
    try {
      setSettings(defaultSettings);

      localStorage.setItem(
        'finwise-settings',
        JSON.stringify(defaultSettings)
      );

      applyTheme('Light');

      setMessage(
        'Settings restored to their defaults.'
      );
    } catch (error) {
      console.error('Settings reset error:', error);

      setMessage(
        'Unable to reset settings. Please try again.'
      );
    }
  };

  return (
    <div className="fin-settings">

      {/* HEADER */}
      <header className="fin-settings-header">
        <div>
          <span className="fin-eyebrow">
            PREFERENCES & CONFIGURATION
          </span>

          <h1>Settings</h1>

          <p>
            Personalize your FinWise experience.
          </p>
        </div>

        <div className="fin-settings-header-icon">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
              stroke="currentColor"
              strokeWidth="1.7"
            />

            <path
              d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </header>

      {/* GENERAL PREFERENCES */}
      <section className="fin-settings-card">
        <div className="fin-section-heading">
          <div className="fin-section-icon green-icon">
            ⚙
          </div>

          <div>
            <h2>General Preferences</h2>
            <p>
              Set your preferred language and currency.
            </p>
          </div>
        </div>

        <div className="fin-settings-fields">

          <div className="fin-field">
            <label htmlFor="fin-currency">
              Default Currency
            </label>

            <select
              id="fin-currency"
              value={settings.currency}
              onChange={(e) =>
                updateSetting('currency', e.target.value)
              }
            >
              <option value="INR">
                ₹ Indian Rupee (INR)
              </option>

              <option value="USD">
                $ US Dollar (USD)
              </option>

              <option value="EUR">
                € Euro (EUR)
              </option>

              <option value="GBP">
                £ British Pound (GBP)
              </option>
            </select>
          </div>

          <div className="fin-field">
            <label htmlFor="fin-language">
              Language
            </label>

            <select
              id="fin-language"
              value="English"
              disabled
            >
              <option value="English">
                English
              </option>
            </select>
          </div>

        </div>
      </section>

      {/* NOTIFICATIONS */}
      <section className="fin-settings-card">
        <div className="fin-section-heading">
          <div className="fin-section-icon purple-icon">
            ♧
          </div>

          <div>
            <h2>Notifications</h2>
            <p>
              Choose the updates you want to receive.
            </p>
          </div>
        </div>

        <div className="fin-setting-list">

          <div className="fin-setting-row">
            <div className="fin-setting-symbol">✉</div>

            <div className="fin-setting-description">
              <strong>Email Notifications</strong>
              <span>
                Receive important updates through email.
              </span>
            </div>

            <Toggle
              checked={settings.emailNotifications}
              onChange={(v) =>
                updateSetting('emailNotifications', v)
              }
            />
          </div>

          <div className="fin-setting-row">
            <div className="fin-setting-symbol">◉</div>

            <div className="fin-setting-description">
              <strong>Budget Alerts</strong>
              <span>
                Get notified when you approach your budget limit.
              </span>
            </div>

            <Toggle
              checked={settings.budgetAlerts}
              onChange={(v) =>
                updateSetting('budgetAlerts', v)
              }
            />
          </div>

          <div className="fin-setting-row">
            <div className="fin-setting-symbol">↗</div>

            <div className="fin-setting-description">
              <strong>Transaction Alerts</strong>
              <span>
                Receive updates about your transactions.
              </span>
            </div>

            <Toggle
              checked={settings.transactionAlerts}
              onChange={(v) =>
                updateSetting('transactionAlerts', v)
              }
            />
          </div>

          <div className="fin-setting-row">
            <div className="fin-setting-symbol">▤</div>

            <div className="fin-setting-description">
              <strong>Monthly Reports</strong>
              <span>
                Get a monthly summary of your finances.
              </span>
            </div>

            <Toggle
              checked={settings.monthlyReports}
              onChange={(v) =>
                updateSetting('monthlyReports', v)
              }
            />
          </div>

        </div>
      </section>

      {/* APPEARANCE */}
      <section className="fin-settings-card">
        <div className="fin-section-heading">
          <div className="fin-section-icon orange-icon">
            ◐
          </div>

          <div>
            <h2>Appearance</h2>
            <p>
              Choose how your FinWise dashboard looks.
            </p>
          </div>
        </div>

        <div className="fin-theme-grid">

          {/* LIGHT THEME */}
          <button
            type="button"
            className={`fin-theme-card ${
              settings.appearance === 'Light' ? 'selected' : ''
            }`}
            onClick={() =>
              updateSetting('appearance', 'Light')
            }
            aria-pressed={settings.appearance === 'Light'}
          >
            <div className="fin-theme-screen light-screen">
              <div className="mock-sidebar">
                <div className="mock-logo"></div>
                <div className="mock-nav active-nav"></div>
                <div className="mock-nav"></div>
                <div className="mock-nav"></div>
              </div>

              <div className="mock-main">
                <div className="mock-topbar"></div>
                <div className="mock-title"></div>

                <div className="mock-cards">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>

                <div className="mock-chart">
                  <div className="mock-chart-line"></div>
                </div>
              </div>
            </div>

            <div className="fin-theme-bottom">
              <div className="fin-theme-name">
                <span className="fin-radio">
                  {settings.appearance === 'Light' && (
                    <span />
                  )}
                </span>

                <div>
                  <strong>Light Mode</strong>
                  <small>Clean and bright</small>
                </div>
              </div>

              {settings.appearance === 'Light' && (
                <span className="fin-selected-label">
                  Selected
                </span>
              )}
            </div>
          </button>

          {/* DARK THEME */}
          <button
            type="button"
            className={`fin-theme-card ${
              settings.appearance === 'Dark' ? 'selected' : ''
            }`}
            onClick={() =>
              updateSetting('appearance', 'Dark')
            }
            aria-pressed={settings.appearance === 'Dark'}
          >
            <div className="fin-theme-screen dark-screen">
              <div className="mock-sidebar">
                <div className="mock-logo"></div>
                <div className="mock-nav active-nav"></div>
                <div className="mock-nav"></div>
                <div className="mock-nav"></div>
              </div>

              <div className="mock-main">
                <div className="mock-topbar"></div>
                <div className="mock-title"></div>

                <div className="mock-cards">
                  <div></div>
                  <div></div>
                  <div></div>
                </div>

                <div className="mock-chart">
                  <div className="mock-chart-line"></div>
                </div>
              </div>
            </div>

            <div className="fin-theme-bottom">
              <div className="fin-theme-name">
                <span className="fin-radio">
                  {settings.appearance === 'Dark' && (
                    <span />
                  )}
                </span>

                <div>
                  <strong>Dark Mode</strong>
                  <small>
                    Comfortable dark appearance
                  </small>
                </div>
              </div>

              {settings.appearance === 'Dark' && (
                <span className="fin-selected-label">
                  Selected
                </span>
              )}
            </div>
          </button>

        </div>

        <div className="fin-theme-note">
          <span>ⓘ</span>
          Your theme preference is applied immediately.
        </div>
      </section>

      {/* PRIVACY */}
      <section className="fin-settings-card">
        <div className="fin-section-heading">
          <div className="fin-section-icon blue-icon">
            ⌑
          </div>

          <div>
            <h2>Privacy & Security</h2>
            <p>
              Manage the visibility of your financial information.
            </p>
          </div>
        </div>

        <div className="fin-setting-row privacy-row">
          <div className="fin-setting-symbol">◈</div>

          <div className="fin-setting-description">
            <strong>Privacy Mode</strong>
            <span>
              Hide financial amounts on your dashboard.
            </span>
          </div>

          <Toggle
            checked={settings.privacyMode}
            onChange={(v) =>
              updateSetting('privacyMode', v)
            }
          />
        </div>
      </section>

      {/* SAVE AREA */}
      <div className="fin-settings-footer">
        <div className="fin-save-message" role="status">
          {message}
        </div>

        <div className="fin-action-buttons">
          <button
            type="button"
            className="fin-reset-button"
            onClick={resetSettings}
          >
            Reset Defaults
          </button>

          <button
            type="button"
            className="fin-save-button"
            onClick={saveSettings}
          >
            Save Changes <span>→</span>
          </button>
        </div>
      </div>

    </div>
  );
}

export default Settings;
