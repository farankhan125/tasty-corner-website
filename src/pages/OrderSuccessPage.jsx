import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { useCart } from '../hooks/useCart';
import { clearPendingOrder } from '../services/orderService';

export default function OrderSuccessPage() {
  const { clearCart } = useCart();
  const [params] = useSearchParams();
  const paid = params.has('session_id');

  useEffect(() => {
    if (!paid) return;
    clearCart();
    clearPendingOrder();
  }, [paid, clearCart]);

  return (
    <>
      <PageHeader title={paid ? 'Thank you' : 'No payment found'} />
      <div className="bg-cream px-5 py-20 text-center text-cocoa">
        <p>{paid ? 'Your payment was submitted and your order is on its way to our kitchen.' : 'Go back to the menu to start an order.'}</p>
        <Button href="/menu" variant="red" size="lg" className="mt-6">Back to the menu</Button>
      </div>
    </>
  );
}
