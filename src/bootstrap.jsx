import React from 'react';
import { createRoot } from 'react-dom/client';
if (window.location.pathname === '/demo') {
  import('./demo/Demo.jsx').then(({default: Demo}) => createRoot(document.getElementById('root')).render(<Demo />));
} else {
  import('./main.jsx');
}
