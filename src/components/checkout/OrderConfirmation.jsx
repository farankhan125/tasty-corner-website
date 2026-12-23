import { m } from 'motion/react';
import { useEffect, useRef } from 'react';
import { visitContent } from '../../data/content';
import { Reveal } from '../../motion/Reveal';
import { EASE_OUT } from '../../motion/tokens';
import Button from '../ui/Button';
import AnimatedCheck from './AnimatedCheck';
import OrderReceipt from './OrderReceipt';

export default function OrderConfirmation({ order }) {
  const headingRef = useRef(null);
  const isDelivery = order.type === 'delivery';
  const firstName = order.customer.name.trim().split(/\s+/)[0];

  // Move focus to the confirmation so screen reader users hear it.
  useEffect(() => {
    window.scrollTo(0, 0);
    headingRef.current?.focus();
  }, []);

  const paymentLabel =
    order.payment === 'card' ? 'Card payment' : isDelivery ? 'Cash on delivery' : 'Pay at collection';

  return (
    <div className="mx-auto max-w-2xl">
      <div className="text-center">
        <AnimatedCheck />
        <m.h2
          ref={headingRef}
          tabIndex={-1}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.55 }}
          className="mt-5 font-display text-5xl uppercase leading-none text-brand-red outline-none sm:text-6xl"
        >
          Thank you, {firstName}!
        </m.h2>
        <m.p className="mt-3 text-lg" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.7 }}>
          Your order <strong>{order.orderNumber}</strong> has been placed.
        </m.p>
        <m.p className="mx-auto mt-2 max-w-md text-cocoa/75" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE_OUT, delay: 0.8 }}>
          {isDelivery
            ? `We will bring it to ${order.address.mode === 'eircode' ? order.address.fullAddress : order.address.street}. Keep your phone nearby in case we need to reach you on ${order.customer.phone}.`
            : `We will have it ready at the counter. Collect it from ${visitContent.address}.`}
        </m.p>
      </div>

      <div className="mt-12">
        <OrderReceipt order={order} paymentLabel={paymentLabel} />
      </div>

      <Reveal className="mt-12 flex flex-wrap justify-center gap-4" delay={0.2}>
        <Button href="/" variant="red" size="lg">
          Back to home
        </Button>
        <Button href="/menu" variant="dark" size="lg">
          Order more
        </Button>
      </Reveal>
    </div>
  );
}