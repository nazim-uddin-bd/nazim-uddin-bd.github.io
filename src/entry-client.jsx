import { startTransition } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@fontsource-variable/anek-latin/wght.css';
import './styles.css';
import { routes } from './routes.jsx';

const root = document.getElementById('root');
const app = <RouterProvider router={createBrowserRouter(routes)} />;
// startTransition lets the page answer taps while it is still waking up.
if (root.firstElementChild) startTransition(() => { hydrateRoot(root, app); });
else createRoot(root).render(app);
