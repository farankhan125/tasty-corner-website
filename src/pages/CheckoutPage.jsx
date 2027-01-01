import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AccountOptions from "../components/checkout/AccountOptions";
import CheckoutSection from "../components/checkout/CheckoutSection";
import DetailsFields from "../components/checkout/DetailsFields";
import OtpDialog from "../components/checkout/OtpDialog";
import SavedAddresses from "../components/checkout/SavedAddresses";
import { LIMITS, cartLimitError } from "../data/limits";
import { useAccount } from "../hooks/useAccount";
import { useOrder } from "../hooks/useOrder";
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
import { useSession } from "../hooks/useSession";
import {
  isGuest,
  requestCode,
  requestContactCode,
  verifyCode,
  verifyContactCode,
  verifyMoveCode,
  setGuest,
  signOut,
  syncAccount,
  tokenFor,
} from "../services/authService";
import { clearOrderId, submitOrder } from "../services/orderService";
import { clearPayment, startCardPayment } from "../services/paymentService";
import {
  applyFormat,
  formatNotes, isIrishNumber } from "../utils/customerFields";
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
  const [verifying, setVerifying] = useState(null); // order waiting for a code
  const [save, setSave] = useState(false);
  const [label, setLabel] = useState(null);
  const navigate = useNavigate();

  // Coming back here drops an unfinished payment; "Place order" starts a fresh one.
  useEffect(clearPayment, []);

  // A logged-in customer orders with their verified number.
  const session = useSession();
  const accountPhone =
    session && !isGuest() ? `0${session.user.phone.replace(/^\+?353/, "")}` : "";
  const { setField } = form;
  useEffect(() => {
    if (accountPhone) setField("phone", accountPhone);
  }, [accountPhone, setField]);
  const account = useAccount();
  const { confirmDelivery, forgetSaved } = useOrder();
  const savedName = account?.name ?? "";
  useEffect(() => {
    if (savedName) setField("name", savedName);
  }, [savedName, setField]);
  const [phoneMode, setPhoneMode] = useState("move");
  const [contact, setContact] = useState(null); // a verified one-off number
  const changedNumber = Boolean(accountPhone) && values.phone !== accountPhone;
  const usingSaved = Boolean(confirmed?.savedId);
  const canVerify = isIrishNumber(values.phone);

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
    // Card details are only ever typed into Stripe's own fields, on the payment page.
    const order = {
      type,
      customer: { name: values.name.trim(), phone: values.phone.trim() },
      address: isDelivery
        ? usingSaved
          ? {
              mode: "saved",
              savedId: confirmed.savedId,
              street: confirmed.label,
              landmark: confirmed.landmark,
            }
          : {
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

    const tooBig = cartLimitError(order.items);
    if (tooBig) {
      setSubmitError(tooBig);
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    const phone = `+353${order.customer.phone.slice(1)}`;
    if (changedNumber && !canVerify) {
      setSubmitError("Enter a valid Irish number so we can send you a code.");
      setSubmitting(false);
      return;
    }
    const once = changedNumber && phoneMode === "once";
    if (once && contact?.phone === phone) return placeOrder(order, contact.token);
    // Every order needs a code for its number, unless already logged in with it.
    if (await tokenFor(phone)) return placeOrder(order);

    let send;
    let verify;
    if (once) {
      send = (channel) => requestContactCode(phone, channel);
      verify = async (code) => {
        const token = await verifyContactCode(phone, code);
        setContact({ phone, token });
        setVerifying(null);
        placeOrder(order, token);
      };
    } else if (changedNumber) {
      send = (channel) => requestContactCode(phone, channel);
      verify = async (code) => {
        await verifyMoveCode(phone, code);
        setVerifying(null);
        placeOrder(order);
      };
    } else {
      send = (channel) => requestCode(phone, channel);
      verify = async (code) => {
        setGuest(true); // cleared after the order if they chose to save their details
        try {
          await verifyCode(phone, code);
        } catch (problem) {
          setGuest(false);
          throw problem;
        }
        setVerifying(null);
        placeOrder(order);
      };
    }
    try {
      await send();
      setVerifying({ phone, verify, send });
    } catch (problem) {
      setSubmitError(problem.message);
    }
    setSubmitting(false);
  };

  // The old login stopped working: ask for a new code, without creating an account.
  const reverify = async (order, phone) => {
    await signOut();
    setSave(false);
    if (order.address?.mode === "saved") {
      forgetSaved();
      setSubmitError("Your login has expired. Please enter your delivery address again.");
      return;
    }
    const send = (channel) => requestCode(phone, channel);
    const verify = async (code) => {
      setGuest(true);
      try {
        await verifyCode(phone, code);
      } catch (problem) {
        setGuest(false);
        throw problem;
      }
      setVerifying(null);
      placeOrder(order, undefined, true);
    };
    try {
      await send();
      setVerifying({ phone, verify, send });
    } catch (problem) {
      setSubmitError(problem.message);
    }
  };

  const placeOrder = async (order, contactToken, asGuest = false) => {
    setVerifying(null);
    setSubmitting(true);
    setSubmitError("");
    const phone = `+353${order.customer.phone.slice(1)}`;
    try {
      // For a one-off number the order still belongs to the logged-in account.
      const token = await tokenFor(contactToken ? `+353${accountPhone.slice(1)}` : phone);
      const options = {
        token,
        contactToken,
        save: !asGuest && Boolean(token) && (save || Boolean(accountPhone)),
        label: order.type === "delivery" ? label : null,
      };
      if (order.payment === "card") {
        // The cart and login stay as they are until the payment succeeds.
        await startCardPayment(order, options);
        navigate("/payment");
        return;
      }
      const { orderNumber } = await submitOrder(order, options);
      setConfirmedOrder({ ...order, orderNumber });
      clearCart();
      // Guests who didn't ask to be remembered are signed out.
      if (isGuest()) {
        if (!save) await signOut();
        setGuest(false);
      }
      syncAccount(); // picks up a newly saved address
    } catch (problem) {
      const phoneUs = visitContent.phone.display;
      const { status } = problem;
      if (status === "already_paid") clearOrderId();
      if (status === "verify" && !asGuest) return reverify(order, phone);
      if (status === "address_changed") {
        await syncAccount();
        forgetSaved();
        openOrderModal("details");
      }
      const messages = {
        blocked: problem.customerMessage,
        too_big: problem.customerMessage,
        too_long: problem.customerMessage,
        verify: "Please verify your number and try again.",
        closed: "We're closed right now, so your order wasn't placed.",
        changed: "Some items or prices have changed. Please check your cart.",
        fee_changed: "The delivery fee has changed. Please confirm your address again.",
        address_check: "We couldn't check your address. Please try again.",
        address_changed: "Your saved address has changed. Please check it before ordering.",
        already_paid: `This order has already been paid for. Call us on ${phoneUs} if you're not sure it arrived.`,
        unconfirmed: `We couldn't confirm your order. Please call us on ${phoneUs} before ordering again.`,
      };
      setSubmitError(
        messages[status] ??
          (order.payment === "card"
            ? "We couldn't open the payment page. You haven't been charged. Please try again."
            : "Your order wasn't placed. Please try again."),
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
    <>
    {verifying && (
      <OtpDialog
        phone={verifying.phone}
        onVerify={verifying.verify}
        onResend={verifying.send}
        onClose={() => setVerifying(null)}
      />
    )}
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
                      <DetailsFields
                        loggedIn={Boolean(accountPhone)}
                        name={values.name}
                        phone={values.phone}
                        validNumber={canVerify}
                        accountPhone={accountPhone}
                        phoneMode={phoneMode}
                        onPhoneMode={setPhoneMode}
                        onCancel={() => {
                          setField("phone", accountPhone);
                          setField("name", savedName || values.name);
                        }}
                        bind={bind}
                        error={error}
                      />
                      <FormField
                        name="notes"
                        label="Notes for the kitchen"
                        optional
                        className="sm:col-span-2"
                      >
                        {(props) => (
                          <textarea
                            {...props}
                            maxLength={LIMITS.notes}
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
                    {isDelivery && account?.addresses?.length > 0 && (
                      <div className="mt-5">
                        <SavedAddresses
                          addresses={account.addresses}
                          selectedId={confirmed?.savedId}
                          onSelect={confirmDelivery}
                          onDifferent={() => openOrderModal("details")}
                        />
                      </div>
                    )}
                    <AccountOptions
                      loggedIn={Boolean(accountPhone)}
                      showSave={!accountPhone && canVerify}
                      save={save}
                      onSave={setSave}
                      showLabel={isDelivery && !usingSaved && (Boolean(accountPhone) || (canVerify && save))}
                      label={label}
                      onLabel={setLabel}
                    />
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
    </>
  );
}
