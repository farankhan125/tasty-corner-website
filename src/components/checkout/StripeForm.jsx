import { loadStripe } from '@stripe/stripe-js/pure';
import {
  CheckoutElementsProvider,
  ContactDetailsElement,
  PaymentElement,
  useCheckoutElements,
} from '@stripe/react-stripe-js/checkout';
import { useMemo, useState } from 'react';
import { getShopOpen } from '../../services/paymentService';
import { formatPrice } from '../../utils/formatPrice';
import { closedMessage } from '../../utils/openingHours';
import Button from '../ui/Button';
import PaymentLoader from './PaymentLoader';

const key = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY;
let stripePromise; // Stripe.js loads only when the payment page is opened
const getStripe = () => (stripePromise ??= loadStripe(key));

// Stripe's fields live in its own frames, so the site's colours and font are passed in.
const elementsOptions = {
  fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&display=swap' }],
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#b32d22',
      colorText: '#2a1f1d',
      colorBackground: '#ffffff',
      colorDanger: '#b32d22',
      fontFamily: 'Barlow, system-ui, sans-serif',
      borderRadius: '12px',
    },
    rules: {
      '.Input, .Tab, .AccordionItem': { border: '2px solid rgba(42, 31, 29, 0.15)', boxShadow: 'none' },
      '.Input:focus': { borderColor: '#b32d22', boxShadow: 'none' },
      '.Tab--selected': { borderColor: '#b32d22' },
      '.Label': { fontWeight: '600' },
    },
  },
};

// Sits under the Pay button. It stays hidden while the form is loading.
const backLink = (
  <div className="mt-4 text-center">
    <Button href="/checkout" className="focus-visible:outline-maroon!">
      Back to checkout
    </Button>
  </div>
);

function PayForm({ total, onPaid }) {
  const state = useCheckoutElements();
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState('');
  // Both of Stripe's parts must have appeared before the form is shown.
  const [emailReady, setEmailReady] = useState(false);
  const [methodsReady, setMethodsReady] = useState(false);
  const ready = emailReady && methodsReady;
  const [loadFailed, setLoadFailed] = useState(false);

  if (state.type === 'error' || loadFailed) {
    return (
      <>
        <p role="alert">We couldn’t load the payment form. Go back to checkout and try again.</p>
        {backLink}
      </>
    );
  }

  const pay = async (event) => {
    event.preventDefault();
    if (state.type !== 'success' || paying) return;
    setPaying(true);
    setMessage('');
    try {
      const shop = await getShopOpen(); // no money is taken while we're closed
      if (!shop.isOpen) {
        setMessage(`${closedMessage(shop)} You haven’t been charged.`);
      } else {
        const result = await state.checkout.confirm({ redirect: 'if_required' });
        if (result.type === 'success') return onPaid();
        setMessage(result.error.message);
      }
    } catch (problem) {
      // Stripe throws for a missing email; anything else gets a plain message.
      setMessage(
        /email/i.test(problem.message)
          ? 'Enter your email address to pay.'
          : 'We couldn’t complete the payment. Please try again.',
      );
    }
    setPaying(false);
  };

  return (
    <>
      {/* The form keeps its full size under the loader, so Stripe can measure its fields correctly. */}
      <div className="relative">
        {!ready && (
          <div className="absolute inset-x-0 top-0">
            <PaymentLoader />
          </div>
        )}
        <form onSubmit={pay} className={`space-y-5 ${ready ? '' : 'opacity-0'}`} inert={!ready}>
          <ContactDetailsElement onReady={() => setEmailReady(true)} onLoadError={() => setLoadFailed(true)} />
          <PaymentElement
            options={{ layout: 'tabs' }}
            onReady={() => setMethodsReady(true)}
            onLoadError={() => setLoadFailed(true)}
          />
          {message && (
            <p role="alert" className="rounded-xl border border-brand-red bg-brand-red/10 px-4 py-3 text-sm">
              {message}
            </p>
          )}
          <Button as="button" type="submit" variant="red" size="lg" className="w-full" disabled={paying || state.type !== 'success'}>
            {paying ? 'Paying…' : `Pay ${formatPrice(total)}`}
          </Button>
          {backLink}
        </form>
      </div>
    </>
  );
}

export default function StripeForm({ clientSecret, total, onPaid }) {
  const options = useMemo(() => ({ clientSecret, elementsOptions }), [clientSecret]);
  if (!key) {
    return (
      <>
        <p role="alert">Online payment isn’t set up yet.</p>
        {backLink}
      </>
    );
  }
  return (
    <CheckoutElementsProvider stripe={getStripe()} options={options}>
      <PayForm total={total} onPaid={onPaid} />
    </CheckoutElementsProvider>
  );
}
