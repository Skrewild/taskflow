import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface SettingsState {
  theme: ThemePreference;
  notifyOnTaskChanges: boolean;
  showToasts: boolean;
  simulateNetworkErrors: boolean;
  slowNetwork: boolean;
}

export const defaultSettings: SettingsState = {
  theme: 'system',
  notifyOnTaskChanges: true,
  showToasts: true,
  simulateNetworkErrors: false,
  slowNetwork: false,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState: defaultSettings,
  reducers: {
    themeChanged: (s, a: PayloadAction<ThemePreference>) => { s.theme = a.payload; },
    settingToggled: (s, a: PayloadAction<'notifyOnTaskChanges' | 'showToasts' | 'simulateNetworkErrors' | 'slowNetwork'>) => { s[a.payload] = !s[a.payload]; },
    settingsReset: () => defaultSettings,
  },
});

export const { themeChanged, settingToggled, settingsReset } = settingsSlice.actions;
export const settingsReducer = settingsSlice.reducer;
export const selectSettings = (s: { settings: SettingsState }) => s.settings;
