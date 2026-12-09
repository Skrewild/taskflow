import type { SettingsState, ThemePreference } from '../model/settingsSlice';

type Toggle = 'notifyOnTaskChanges' | 'showToasts' | 'simulateNetworkErrors' | 'slowNetwork';

export function SettingsForm({ settings, onTheme, onToggle }: {
  settings: SettingsState;
  onTheme: (t: ThemePreference) => void;
  onToggle: (key: Toggle) => void;
}) {
  const toggles: Array<{ key: Toggle; label: string; hint: string }> = [
    { key: 'notifyOnTaskChanges', label: 'Activity notifications', hint: 'Add a notification when a task is changed or a call is checked.' },
    { key: 'showToasts', label: 'Pop-up toasts', hint: 'Show short confirmation messages in the corner.' },
    { key: 'slowNetwork', label: 'Slow network', hint: 'Mock API responds in about 3 seconds.' },
    { key: 'simulateNetworkErrors', label: 'Simulate network errors', hint: 'Mock API returns an error for every request except sign-in.' },
  ];
  return (
    <div className="form">
      <fieldset className="field">
        <legend>Theme</legend>
        <div className="segmented">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button key={t} type="button" className={settings.theme === t ? 'active' : ''} onClick={() => onTheme(t)}>{t}</button>
          ))}
        </div>
      </fieldset>
      {toggles.map((t) => (
        <label key={t.key} className="toggle">
          <input type="checkbox" checked={settings[t.key]} onChange={() => onToggle(t.key)} />
          <span>
            <strong>{t.label}</strong>
            <span className="small muted block">{t.hint}</span>
          </span>
        </label>
      ))}
    </div>
  );
}
