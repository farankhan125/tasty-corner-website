import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import BasketBar from './components/cart/BasketBar';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import ScrollManager from './components/layout/ScrollManager';
import { useBasketVisible } from './hooks/useBasketVisible';
import PageTransition from './motion/PageTransition';
import CheckoutPage from './pages/CheckoutPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MenuPage from './pages/MenuPage';
import NotFoundPage from './pages/NotFoundPage';
import PaymentPage from './pages/PaymentPage';
import { syncAccount } from './services/authService';

export default function App() {
  const basketVisible = useBasketVisible();
  const location = useLocation(); // passed to <Routes> so the old page stays intact while it fades out

  // A number blocked since the last visit is signed out here.
  useEffect(() => {
    syncAccount();
  }, []);

  return (
    <div className="bg-brand-red">
      <ScrollManager />
      <Navbar />
      <main>
        <PageTransition>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/payment" element={<PaymentPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer reserveBasketSpace={basketVisible} />
      <BasketBar />
    </div>
  );
}