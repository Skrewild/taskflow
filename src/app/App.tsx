import { Provider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { ServicesProvider } from '@core/di/ServicesContext';
import { Toaster } from '@features/notifications';
import { ThemeSync } from '@features/settings';
import type { AppServices } from './services';
import type { AppStore } from './store';
import { router } from './router';

export function App({ services, store }: { services: AppServices; store: AppStore }) {
  return (
    <ServicesProvider services={services}>
      <Provider store={store}>
        <ThemeSync />
        <RouterProvider router={router} />
        <Toaster />
      </Provider>
    </ServicesProvider>
  );
}
