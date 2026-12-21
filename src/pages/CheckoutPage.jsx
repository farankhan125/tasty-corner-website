import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";
import CheckoutSection from "../components/checkout/CheckoutSection";
import FormField from "../components/checkout/FormField";
import OrderConfirmation from "../components/checkout/OrderConfirmation";
import OrderSummary from "../components/checkout/OrderSummary";
import OrderTypeSelector from "../components/checkout/OrderTypeSelector";
import PaymentSelector from "../components/checkout/PaymentSelector";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { ChevronDownIcon, PinIcon } from "../components/ui/icons";
import { visitContent } from "../data/content";
import { useCart } from "../hooks/useCart";
import { useCartDrawer } from "../hooks/useCartDrawer";
import { useCheckoutForm } from "../hooks/useCheckoutForm";
import Collapse from "../motion/Collapse";
import { EASE_OUT } from "../motion/tokens";
import { submitOrder } from "../services/orderService";
import {
  distanceOptions,
  getTotals,
  meetsMinimum,
} from "../utils/pricing";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { open: openCart } = useCartDrawer();
  const form = useCheckoutForm();
  const { values, bind, error, setField } = form;

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const totals = getTotals(values.type, subtotal, values.distance);
  const canOrder = meetsMinimum(values.type, subtotal);
  const isDelivery = values.type === "delivery";

  // Changing delivery/collection or the cart clears an old submit error.
  useEffect(() => setSubmitError(""), [values.type, subtotal]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || !canOrder) return;

    const firstInvalid = form.validateAll();
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    // Card details are deliberately not part of the order object.
    const order = {
      type: values.type,
      customer: { name: values.name.trim(), phone: values.phone.trim() },
      address: isDelivery
        ? {
            distanceKm: Number(values.distance),
            street: values.address.trim(),
            landmark: values.landmark.trim(),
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
      const { orderNumber } = await submitOrder(order);
      setConfirmedOrder({ ...order, orderNumber });
      clearCart();
    } catch {
      setSubmitError(
        "Something went wrong and your order was not placed. Please try again.",
      );
    } finally {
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
              text="Almost there. Tell us how you would like your order."
            />

            <div className="bg-cream text-cocoa">
              <div className="mx-auto grid max-w-7xl gap-8 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start lg:gap-10">
                <form
                  id="checkout-form"
                  onSubmit={handleSubmit}
                  noValidate
                  className="space-y-6"
                >
                  <CheckoutSection step={1} title="Order type">
                    <OrderTypeSelector
                      value={values.type}
                      onChange={(type) => setField("type", type)}
                    />
                  </CheckoutSection>

                  <CheckoutSection step={2} title="Your details">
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
                            {...bind("name")}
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
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="087 123 4567"
                            {...bind("phone")}
                          />
                        )}
                      </FormField>
                    </div>
                  </CheckoutSection>

                  <CheckoutSection
                    step={3}
                    title={isDelivery ? "Delivery address" : "Collection"}
                  >
                    {/* The address fields and the collection note slide past each other when the order type changes. */}
                    <Collapse show={isDelivery}>
                      <div className="space-y-4 pb-4">
                        <FormField
                          name="distance"
                          label="How far are you from us?"
                          error={error("distance")}
                        >
                          {(props) => (
                            <div className="relative">
                              <select
                                {...props}
                                {...bind("distance")}
                                className={`${props.className} appearance-none pr-11`}
                              >
                                <option value="">Choose your distance</option>
                                {distanceOptions.map((option) => (
                                  <option
                                    key={option.value}
                                    value={option.value}
                                  >
                                    {option.label}
                                  </option>
                                ))}
                              </select>
                              <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2" />
                            </div>
                          )}
                        </FormField>
                        <FormField
                          name="address"
                          label="House number and street"
                          error={error("address")}
                        >
                          {(props) => (
                            <textarea
                              {...props}
                              rows={2}
                              autoComplete="street-address"
                              placeholder="House 12, Street 4"
                              {...bind("address")}
                            />
                          )}
                        </FormField>
                        <FormField
                          name="landmark"
                          label="Landmark or delivery instructions"
                          optional
                        >
                          {(props) => (
                            <input
                              {...props}
                              type="text"
                              placeholder="Near the green gate, ring the bell"
                              {...bind("landmark")}
                            />
                          )}
                        </FormField>
                      </div>
                    </Collapse>

                    <Collapse show={!isDelivery}>
                      <div className="mb-4 flex gap-3 rounded-xl bg-cream px-4 py-4">
                        <PinIcon className="mt-0.5 size-5 shrink-0 text-brand-red" />
                        <div>
                          <p className="font-bold">{visitContent.address}</p>
                          <p className="mt-1 text-sm text-cocoa/70">
                            Come to the counter and give us your name when you
                            arrive.
                          </p>
                        </div>
                      </div>
                    </Collapse>

                    <FormField
                      name="notes"
                      label="Notes for the kitchen"
                      optional
                    >
                      {(props) => (
                        <textarea
                          {...props}
                          rows={2}
                          placeholder="No onions, extra napkins…"
                          {...bind("notes")}
                        />
                      )}
                    </FormField>
                  </CheckoutSection>

                  <CheckoutSection step={4} title="Payment">
                    <PaymentSelector form={form} />
                  </CheckoutSection>
                </form>

                <OrderSummary
                  items={items}
                  totals={totals}
                  orderType={values.type}
                  canOrder={canOrder}
                  submitting={submitting}
                  submitError={submitError}
                  onEditCart={openCart}
                  onSwitchToCollection={() => setField("type", "collection")}
                />
              </div>
            </div>
          </>
        )}
      </m.div>
    </AnimatePresence>
  );
}
