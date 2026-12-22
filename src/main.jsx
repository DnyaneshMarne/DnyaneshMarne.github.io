import React from 'react';
import { createRoot } from 'react-dom/client';
// base styles without the bundled all-weights font file; only the Latin
// subset of the weights the page uses is loaded
import '@cloudscape-design/global-styles/index-base.css';
import '@fontsource/open-sans/latin-400.css';
import '@fontsource/open-sans/latin-700.css';
import '@fontsource/open-sans/latin-800.css';
import './styles.css';
import App from './App';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
