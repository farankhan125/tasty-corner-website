import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import CartDrawerProvider from './context/CartDrawerProvider.jsx';
import CartProvider from './context/CartProvider.jsx';
import ModifierModalProvider from './context/ModifierModalProvider.jsx';
import FlyProvider from './motion/FlyProvider.jsx';
import MotionProvider from './motion/MotionProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionProvider>
      <BrowserRouter>
        <CartProvider>
          <ModifierModalProvider>
            <CartDrawerProvider>
              <FlyProvider>
                <App />
              </FlyProvider>
            </CartDrawerProvider>
          </ModifierModalProvider>
        </CartProvider>
      </BrowserRouter>
    </MotionProvider>
  </StrictMode>,
);