import { m } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import OrderConfirmation from '../components/checkout/OrderConfirmation';
import PaymentLoader from '../components/checkout/PaymentLoader';
import StripeForm from '../components/checkout/StripeForm';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import { visitContent } from '../data/content';
import { useCart } from '../hooks/useCart';
import { EASE_OUT } from '../motion/tokens';
import { isGuest, setGuest, signOut, syncAccount } from '../services/authService';
import { clearOrderId } from '../services/orderService';
import { clearPayment, getPaymentStatus, loadPayment } from '../services/paymentService';
import { formatPrice } from '../utils/formatPrice';

const POLL_MS = 2000;
const POLL_TRIES = 20;
const wait = () => new Promise((resolve) => setTimeout(resolve, POLL_MS));

const TITLES = { sent: 'Order placed', failed: 'Payment received', waiting: 'Payment received' };

export default function PaymentPage() {
  const [pending] = useState(loadPayment);
  const [params] = useSearchParams();
  const sessionId = params.get('session_id') || pending?.sessionId;
  const { clearCart } = useCart();
  // checking, form, waiting, sent, failed, expired or unknown
  const [phase, setPhase] = useState('checking');
  const [orderRef, setOrderRef] = useState(pending?.order.orderNumber);
  const started = useRef(false);

  // Runs once the money has been taken, then waits for the POS.
  const finish = async () => {
    setPhase('waiting');
    clearCart();
    clearOrderId();

    let outcome = 'failed';
    for (let i = 0; i < POLL_TRIES; i += 1) {
      const status = await getPaymentStatus(sessionId).catch(() => null);
      if (status?.orderRef) setOrderRef(status.orderRef);
      if (['sent', 'failed', 'unconfirmed'].includes(status?.order)) {
        outcome = status.order === 'sent' ? 'sent' : 'failed';
        break;
      }
      await wait();
    }
    setPhase(outcome);

    // Guests who didn't ask to be remembered are signed out.
    if (pending && isGuest()) {
      if (!pending.save) await signOut();
      setGuest(false);
    }
    clearPayment();
    syncAccount();
  };

  // A reload, or the way back from a bank, may arrive here already paid.
  useEffect(() => {
    if (!sessionId || started.current) return;
    started.current = true;
    getPaymentStatus(sessionId)
      .then((status) => {
        if (status.paid) finish();
        else if (status.expired) setPhase('expired');
        else setPhase(pending ? 'form' : 'unknown');
      })
      .catch(() => setPhase(pending ? 'form' : 'unknown'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!sessionId) return <Navigate to="/checkout" replace />;

  const phoneUs = visitContent.phone.display;
  const back = (
    <Button href="/checkout" className="focus-visible:outline-maroon!">
      Back to checkout
    </Button>
  );

  return (
    <>
      <PageHeader title={TITLES[phase] ?? 'Payment'} />
      <div className="bg-cream text-cocoa">
        <m.div
          key={phase}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8"
        >
          {phase === 'sent' && pending ? (
            <OrderConfirmation order={pending.order} />
          ) : (
            <div className="mx-auto max-w-xl space-y-6">
              {phase === 'form' && (
                <div className="rounded-2xl bg-white p-5 shadow-[0_3px_0_rgba(0,0,0,0.12)] sm:p-7">
                  <p className="mb-5 flex items-baseline justify-between gap-4 font-display text-2xl uppercase text-brand-red">
                    <span>Total to pay</span>
                    <span>{formatPrice(pending.order.total)}</span>
                  </p>
                  <StripeForm clientSecret={pending.clientSecret} total={pending.order.total} onPaid={finish} />
                </div>
              )}
              <div role="status" className="space-y-6 text-center text-lg">
                {phase === 'checking' && <PaymentLoader />}
                {phase === 'waiting' && <PaymentLoader text="Payment received. Sending your order to the kitchen…" />}
                {phase === 'sent' && <p>Your order <strong>{orderRef}</strong> has been paid online and placed.</p>}
                {phase === 'failed' && (
                  <p>
                    Payment received. Please call us on <a className="font-bold underline" href={`tel:${phoneUs.replace(/\s/g, '')}`}>{phoneUs}</a> to
                    confirm your order{orderRef ? <> <strong>{orderRef}</strong></> : null}.
                  </p>
                )}
                {phase === 'expired' && <p>This payment page has expired. You haven’t been charged.</p>}
                {phase === 'unknown' && <p>We couldn’t check this payment. If you’ve been charged, call us on {phoneUs}.</p>}
                {(phase === 'expired' || phase === 'unknown') && back}
              </div>
            </div>
          )}
        </m.div>
      </div>
    </>
  );
}
