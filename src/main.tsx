import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {adoptMigratedData} from './services/storage';

adoptMigratedData();

createRoot(document.getElementById('root')!).render(<App />);
