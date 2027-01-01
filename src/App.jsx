import { Route, Routes, useLocation } from 'react-router-dom';
import BasketBar from './components/cart/BasketBar';
import Footer from './components/layout/Footer';
import Navbar from './components/layout/Navbar';
import PromoModal from './components/ui/PromoModal';
import ScrollManager from './components/layout/ScrollManager';
import { useBasketVisible } from './hooks/useBasketVisible';
import PageTransition from './motion/PageTransition';
import CheckoutPage from './pages/CheckoutPage';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';
import NotFoundPage from './pages/NotFoundPage';
import OrderSuccessPage from './pages/OrderSuccessPage';

export default function App() {
  const basketVisible = useBasketVisible();
  const location = useLocation(); // passed to <Routes> so the old page stays intact while it fades out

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
            <Route path="/order/success" element={<OrderSuccessPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageTransition>
      </main>
      <Footer reserveBasketSpace={basketVisible} />
      <BasketBar />
      <PromoModal />
    </div>
  );
}