import { useDispatch, useSelector } from 'react-redux';
import { useServices } from '@core/di/ServicesContext';
import { Button, Card } from '@shared/ui';
import { useDocumentTitle } from '@shared/hooks/useDocumentTitle';
import { selectSettings, settingToggled, settingsReset, themeChanged } from '../model/settingsSlice';
import { SettingsForm } from './SettingsForm';

export function SettingsPage() {
  useDocumentTitle('Settings');
  const settings = useSelector(selectSettings);
  const dispatch = useDispatch();
  const { mock } = useServices();

  return (
    <div className="page page--narrow">
      <h1>Settings</h1>
      <Card title="Preferences">
        <SettingsForm settings={settings} onTheme={(t) => dispatch(themeChanged(t))} onToggle={(k) => dispatch(settingToggled(k))} />
      </Card>
      <Card title="Maintenance">
        <div className="toolbar">
          <Button variant="secondary" onClick={() => dispatch(settingsReset())}>Restore default settings</Button>
          {mock && (
            <Button variant="danger" onClick={() => { if (confirm('Reset all demo data?')) { mock.reset(); location.reload(); } }}>
              Reset demo data
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
