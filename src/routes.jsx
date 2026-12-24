import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Projects from './pages/Projects.jsx';
import Project from './pages/Project.jsx';
import About from './pages/About.jsx';
import Soon from './pages/Soon.jsx';

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'projects', element: <Projects /> },
      { path: 'projects/:slug', element: <Project /> },
      { path: 'about', element: <About /> },
      { path: 'blog', element: <Soon title="Blog" phase={5} /> },
      { path: 'contact', element: <Soon title="Contact" phase={5} /> },
      { path: '*', element: <Soon title="Page not found" /> },
    ],
  },
];
