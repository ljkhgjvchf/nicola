import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import { ThemeProvider } from 'next-themes'
import { LanguageProvider } from './contexts/LanguageContext'

const root = document.getElementById("root")!;
const app = (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </ThemeProvider>
);

// Prerendered routes (scripts/prerender.mjs) ship HTML in #root: reuse it instead of repainting.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
