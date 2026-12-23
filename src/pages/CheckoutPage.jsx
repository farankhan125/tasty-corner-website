import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";
import AddressAutocomplete from "../components/checkout/AddressAutocomplete";
import AddressTypeToggle from "../components/checkout/AddressTypeToggle";
import CheckoutSection from "../components/checkout/CheckoutSection";
import EircodeResults from "../components/checkout/EircodeResults";
import FormField from "../components/checkout/FormField";
import OrderConfirmation from "../components/checkout/OrderConfirmation";
import OrderSummary from "../components/checkout/OrderSummary";
import OrderTypeSelector from "../components/checkout/OrderTypeSelector";
import PaymentSelector from "../components/checkout/PaymentSelector";
import Button from "../components/ui/Button";
import PageHeader from "../components/ui/PageHeader";
import { PinIcon } from "../components/ui/icons";
import { visitContent } from "../data/content";
import { useCart } from "../hooks/useCart";
import { useCartDrawer } from "../hooks/useCartDrawer";
import { useCheckoutForm } from "../hooks/useCheckoutForm";
import { useDeliveryDistance } from "../hooks/useDeliveryDistance";
import { useEircodeLookup } from "../hooks/useEircodeLookup";
import Collapse from "../motion/Collapse";
import MaxMotion from "../motion/MaxMotion";
import { EASE_OUT } from "../motion/tokens";
import { getEircodeLocation } from "../services/eircodeService";
import { submitOrder } from "../services/orderService";
import { formatEircode } from "../utils/checkoutValidation";
import { getTotals, maxKm, meetsMinimum } from "../utils/pricing";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { open: openCart } = useCartDrawer();
  const form = useCheckoutForm();
  const { values, bind, error, setField } = form;

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [needsSelection, setNeedsSelection] = useState(false);

  const canOrder = meetsMinimum(values.type, subtotal);
  const isDelivery = values.type === "delivery";
  const usingEircode = values.addressMode === "eircode";

  const lookup = useEircodeLookup(values.eircode, isDelivery && usingEircode);
  // One result is chosen automatically. With several, the customer picks one.
  const selectedAddress =
    lookup.addresses.length === 1
      ? lookup.addresses[0]
      : lookup.addresses.includes(values.eircodeAddress)
        ? values.eircodeAddress
        : "";

  // The place we measure to: from the Eircode, or from the chosen suggestion.
  const pickedLocation =
    values.addressPick?.text === values.address
      ? values.addressPick.location
      : null;
  const eircodeLocation =
    lookup.status === "done"
      ? getEircodeLocation(values.eircode.trim())
      : null;
  const destination = !isDelivery
    ? null
    : usingEircode
      ? eircodeLocation
      : pickedLocation;

  const distance = useDeliveryDistance(destination);
  const distanceFailed =
    distance.status === "error" ||
    (lookup.status === "done" && !eircodeLocation);
  const outOfRange = distance.km > maxKm;
  const totals = getTotals(
    values.type,
    subtotal,
    outOfRange ? "" : distance.km,
  );

  const addressLabel = usingEircode
    ? selectedAddress || values.eircode.trim()
    : values.address;
  const outOfRangeMessage = `${addressLabel} is outside our 10 km delivery area. Change your address or switch to collection.`;
  const failedMessage = `We couldn't check the distance. Try another address, choose collection or call us on ${visitContent.phone.display}.`;

  // Changing the order type, cart or address clears an old submit error.
  useEffect(
    () => setSubmitError(""),
    [
      values.type,
      values.address,
      values.addressMode,
      subtotal,
      lookup.status,
      distance.status,
    ],
  );
  useEffect(() => setNeedsSelection(false), [values.eircode]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || !canOrder) return;

    const firstInvalid = form.validateAll();
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    if (isDelivery) {
      if (usingEircode && lookup.status !== "done") {
        setSubmitError(
          lookup.status === "loading"
            ? "We're still finding your address. Please try again in a moment."
            : `We couldn't check your Eircode. Switch to Address, choose collection or call us on ${visitContent.phone.display}.`,
        );
        return;
      }
      if (!usingEircode && !pickedLocation) {
        setSubmitError("Please choose your address from the list.");
        document.getElementById("field-address")?.focus();
        return;
      }
      if (distanceFailed) {
        setSubmitError(failedMessage);
        return;
      }
      if (distance.status !== "done") {
        setSubmitError(
          "We're still checking your address. Please try again in a moment.",
        );
        return;
      }
      if (outOfRange) {
        setSubmitError(outOfRangeMessage);
        return;
      }
      if (usingEircode && !selectedAddress) {
        setNeedsSelection(true);
        document.getElementById("field-eircodeAddress")?.focus();
        return;
      }
    }

    // Card details are deliberately not part of the order object.
    const order = {
      type: values.type,
      customer: { name: values.name.trim(), phone: values.phone.trim() },
      address: isDelivery
        ? {
            mode: values.addressMode,
            street: usingEircode ? "" : values.address.trim(),
            eircode: usingEircode ? values.eircode.trim() : "",
            fullAddress: usingEircode ? selectedAddress : "",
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
                        <AddressTypeToggle
                          value={values.addressMode}
                          onChange={(mode) => setField("addressMode", mode)}
                        />

                        <MaxMotion>
                          <m.div
                            layout="size"
                            transition={{
                              layout: { duration: 0.25, ease: EASE_OUT },
                            }}
                          >
                            {!usingEircode ? (
                              <AddressAutocomplete
                                value={values.address}
                                error={error("address")}
                                onBlur={bind("address").onBlur}
                                onType={(text) => {
                                  setField("address", text);
                                  setField("addressPick", null);
                                }}
                                onSelect={(text, location) =>
                                  setField("addressPick", { text, location })
                                }
                              />
                            ) : (
                              <>
                                <FormField
                                  name="eircode"
                                  label="Eircode"
                                  error={error("eircode")}
                                  hint={
                                    lookup.status === "idle"
                                      ? "Seven characters, for example E91 F7Y0."
                                      : undefined
                                  }
                                >
                                  {(props) => (
                                    <input
                                      {...props}
                                      type="text"
                                      autoComplete="postal-code"
                                      autoCapitalize="characters"
                                      placeholder="E91 F7Y0"
                                      {...bind("eircode", formatEircode)}
                                    />
                                  )}
                                </FormField>
                                <EircodeResults
                                  status={lookup.status}
                                  addresses={lookup.addresses}
                                  selected={selectedAddress}
                                  onSelect={(address) =>
                                    setField("eircodeAddress", address)
                                  }
                                  error={
                                    needsSelection && !selectedAddress
                                      ? "Please select your address."
                                      : undefined
                                  }
                                />
                              </>
                            )}

                            {(outOfRange || distanceFailed) && (
                              <div
                                role="alert"
                                className="mt-3 rounded-xl bg-brand-red/10 px-4 py-3 text-sm font-semibold text-brand-red"
                              >
                                <p>
                                  {outOfRange
                                    ? outOfRangeMessage
                                    : failedMessage}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setField("type", "collection")
                                  }
                                  className="mt-2 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
                                >
                                  Switch to collection
                                </button>
                              </div>
                            )}
                          </m.div>

                          <m.div
                            layout="position"
                            transition={{
                              layout: { duration: 0.25, ease: EASE_OUT },
                            }}
                          >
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
                          </m.div>
                        </MaxMotion>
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