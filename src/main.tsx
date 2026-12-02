import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/design/global.css';
import { Mockup } from '@/mockup/Mockup';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Mockup />
  </StrictMode>,
);
