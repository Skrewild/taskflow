import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { createAppServices } from './app/services';
import { createAppStore } from './app/store';
import { restoreSession } from '@features/auth';
import './styles.css';

const services = createAppServices();
const store = createAppStore(services);
void store.dispatch(restoreSession());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App services={services} store={store} />
  </StrictMode>,
);
