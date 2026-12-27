import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";
import CheckoutSection from "../components/checkout/CheckoutSection";
import FormField from "../components/checkout/FormField";
import OrderConfirmation from "../components/checkout/OrderConfirmation";
import OrderSummary from "../components/checkout/OrderSummary";
import PaymentSelector from "../components/checkout/PaymentSelector";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { visitContent } from "../data/content";
import { useCart } from "../hooks/useCart";
import { useCartDrawer } from "../hooks/useCartDrawer";
import { useCheckoutForm } from "../hooks/useCheckoutForm";
import { useCheckoutOrder } from "../hooks/useCheckoutOrder";
import { getShopStatus, useShopStatus } from "../hooks/useShopStatus";
import { EASE_OUT } from "../motion/tokens";
import { startCardPayment, submitOrder } from "../services/orderService";
import {
  applyFormat,
  formatName,
  formatNotes,
  formatPhone,
} from "../utils/customerFields";
import { closedMessage } from "../utils/openingHours";
import { getTotals, maxKm, meetsMinimum } from "../utils/pricing";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { open: openCart } = useCartDrawer();
  const { type, confirmed, status, km, setType, openOrderModal } =
    useCheckoutOrder();
  const form = useCheckoutForm(type);
  const shop = useShopStatus();
  const { values, bind, error } = form;

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  // Coming back from Stripe with the Back button must not leave the button stuck.
  useEffect(() => {
    const reset = () => setSubmitting(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  const canOrder = meetsMinimum(type, subtotal);
  const isDelivery = type === "delivery";
  const totals = getTotals(type, subtotal, km);

  const addressProblem =
    status === "outOfRange"
      ? `This address is outside our ${maxKm} km delivery area.`
      : status === "failed"
        ? `We couldn't check the distance. Change your address, choose collection or call us on ${visitContent.phone.display}.`
        : "";

  // Changing the order type, cart or address clears an old submit error.
  useEffect(() => setSubmitError(""), [type, confirmed, subtotal, status]);

  // Collection switches at once. Delivery only applies after the pop-up confirms an address.
  const switchType = () => {
    if (!type) openOrderModal("choose");
    else if (isDelivery) setType("collection");
    else openOrderModal("details");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || !canOrder || !getShopStatus().isOpen) return;

    if (!type) {
      openOrderModal("choose");
      return;
    }

    const firstInvalid = form.validateAll();
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    if (isDelivery && status !== "ok") {
      setSubmitError(
        status === "checking"
          ? "We're still checking your address. Please try again in a moment."
          : addressProblem,
      );
      return;
    }

    const usingEircode = confirmed?.details.mode === "eircode";
    // Card details are deliberately not part of the order object.
    const order = {
      type,
      customer: { name: values.name.trim(), phone: values.phone.trim() },
      address: isDelivery
        ? {
            mode: usingEircode ? "eircode" : "address",
            placeId: usingEircode
              ? ""
              : (confirmed.details.pick?.placeId ?? ""),
            street: usingEircode ? "" : confirmed.label.trim(),
            eircode: usingEircode ? confirmed.details.eircode.trim() : "",
            fullAddress: usingEircode ? confirmed.label : "",
            landmark: confirmed.landmark,
          }
        : null,
      notes: values.notes.trim(),
      payment: values.payment,
      items: items.map(({ lineId, id, name, price, quantity, modifiers }) => ({
        lineId,
        id,
        name,
        price,
        quantity,
        modifiers,
      })),
      ...totals,
      placedAt: new Date().toISOString(),
    };

    setSubmitting(true);
    setSubmitError("");
    try {
      if (order.payment === "card") {
        window.location.assign(await startCardPayment(order));
        return; // stay in "submitting" while the browser leaves
      }
      const { orderNumber } = await submitOrder(order);
      setConfirmedOrder({ ...order, orderNumber });
      clearCart();
      setSubmitting(false);
    } catch {
      setSubmitError(
        "Something went wrong and your order was not placed. Please try again.",
      );
      setSubmitting(false);
    }
  };

  const view = confirmedOrder
    ? "confirmed"
    : items.length === 0
      ? "empty"
      : "form";

  // The three views (form, empty cart, confirmation) cross-fade instead of swapping instantly.
  return (
    <AnimatePresence mode="wait">
      <m.div
        key={view}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
      >
        {view === "confirmed" && (
          <>
            <PageHeader title="Order placed" />
            <div className="bg-cream text-cocoa">
              <div className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8">
                <OrderConfirmation order={confirmedOrder} />
              </div>
            </div>
          </>
        )}

        {view === "empty" && (
          <>
            <PageHeader title="Checkout" />
            <div className="bg-cream text-cocoa">
              <div className="mx-auto flex max-w-7xl flex-col items-center px-5 py-20 text-center sm:px-8">
                <p className="font-display text-3xl uppercase text-brand-red">
                  Your cart is empty
                </p>
                <p className="mt-2 max-w-sm text-cocoa/70">
                  Add something from the menu and come back to check out.
                </p>
                <Button href="/menu" variant="red" size="lg" className="mt-6">
                  Browse the menu
                </Button>
              </div>
            </div>
          </>
        )}

        {view === "form" && (
          <>
            <PageHeader
              title="Checkout"
              text="Almost there. Add your details and payment."
            />

            <div className="bg-cream text-cocoa">
              <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10">
                <form
                  id="checkout-form"
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <CheckoutSection step={1} title="Your details">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormField
                        name="name"
                        label="Full name"
                        error={error("name")}
                      >
                        {(props) => (
                          <input
                            {...props}
                            type="text"
                            autoComplete="name"
                            placeholder="Your name"
                            autoCapitalize="words"
                            {...bind("name")}
                            onChange={(event) => {
                              applyFormat(event.target, formatName);
                              bind("name").onChange(event);
                            }}
                          />
                        )}
                      </FormField>
                      <FormField
                        name="phone"
                        label="Phone number"
                        error={error("phone")}
                      >
                        {(props) => (
                          <input
                            {...props}
                            type="tel"
                            inputMode="numeric"
                            autoComplete="tel"
                            placeholder="0871234567"
                            {...bind("phone")}
                            onChange={(event) => {
                              applyFormat(event.target, formatPhone);
                              bind("phone").onChange(event);
                            }}
                          />
                        )}
                      </FormField>
                      <FormField
                        name="notes"
                        label="Notes for the kitchen"
                        optional
                        className="sm:col-span-2"
                      >
                        {(props) => (
                          <textarea
                            {...props}
                            rows={2}
                            placeholder="No onions, extra napkins…"
                            autoCapitalize="sentences"
                            {...bind("notes")}
                            onChange={(event) => {
                              applyFormat(event.target, formatNotes);
                              bind("notes").onChange(event);
                            }}
                          />
                        )}
                      </FormField>
                    </div>
                  </CheckoutSection>

                  <CheckoutSection step={2} title="Payment">
                    <PaymentSelector form={form} />
                  </CheckoutSection>
                </form>

                <OrderSummary
                  items={items}
                  totals={totals}
                  orderType={type}
                  delivery={confirmed}
                  addressProblem={addressProblem}
                  canOrder={canOrder}
                  closedText={shop.isOpen ? "" : closedMessage(shop)}
                  submitting={submitting}
                  submitError={submitError}
                  onEditCart={openCart}
                  onSwitchType={switchType}
                  onChangeAddress={() => openOrderModal("details")}
                  onSwitchToCollection={() => setType("collection")}
                />
              </div>
            </div>
          </>
        )}
      </m.div>
    </AnimatePresence>
  );
}
