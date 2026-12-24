import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import '@fontsource-variable/anek-latin/wdth.css';
import './styles.css';
import { routes } from './routes.jsx';

const root = document.getElementById('root');
const app = <RouterProvider router={createBrowserRouter(routes)} />;
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
