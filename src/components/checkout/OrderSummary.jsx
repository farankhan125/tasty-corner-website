import { cartLimitError } from "../../data/limits";
import { visitContent } from "../../data/content";
import AnimatedNumber from "../../motion/AnimatedNumber";
import Collapse from "../../motion/Collapse";
import { Reveal } from "../../motion/Reveal";
import TextSwap from "../../motion/TextSwap";
import { formatPrice } from "../../utils/formatPrice";
import { formatModifiers } from "../../utils/modifiers";
import { minOrder } from "../../utils/pricing";
import Button from "../ui/Button";
import { SpinnerIcon } from "../ui/icons";

const linkButton =
  "shrink-0 rounded-md text-sm font-bold text-brand-red underline underline-offset-4 transition-colors hover:text-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red disabled:opacity-60";

const typeNames = { delivery: "Delivery", collection: "Collection" };

function Row({ label, value, strong = false }) {
  return (
    <div
      className={`flex items-baseline justify-between ${strong ? "text-lg font-bold" : "text-sm"}`}
    >
      <dt>{label}</dt>
      <dd
        className={
          strong ? "font-display text-3xl leading-none" : "font-semibold"
        }
      >
        {value}
      </dd>
    </div>
  );
}

// Order type, delivery address and the switch between delivery and collection.
function OrderDetails({ orderType, delivery, addressProblem, disabled, onSwitchType, onChangeAddress }) {
  const action = !orderType
    ? "Choose"
    : orderType === "delivery"
      ? "Switch to collection"
      : "Switch to delivery";

  return (
    <div className="mt-3 border-t border-cocoa/10 pt-4 text-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold" aria-live="polite">
          <TextSwap id={orderType ?? "none"}>
            {typeNames[orderType] ?? "Delivery or collection?"}
          </TextSwap>
        </p>
        <button type="button" onClick={onSwitchType} disabled={disabled} className={linkButton}>
          <TextSwap id={action}>{action}</TextSwap>
        </button>
      </div>

      <Collapse show={orderType === "delivery" && Boolean(delivery)}>
        <div className="pt-1 leading-snug text-cocoa/70">
          <p className="break-words">{delivery?.label}</p>
          {delivery?.landmark && <p className="mt-1 break-words">{delivery.landmark}</p>}
          <button type="button" onClick={onChangeAddress} disabled={disabled} className={`mt-1 ${linkButton}`}>
            Edit address
          </button>
        </div>
      </Collapse>

      <Collapse show={orderType === "collection"}>
        <p className="break-words pt-1 leading-snug text-cocoa/70">{visitContent.address}</p>
      </Collapse>

      <Collapse show={Boolean(addressProblem)}>
        <div role="alert" className="mt-2 rounded-xl bg-brand-red/10 px-4 py-3 font-semibold text-brand-red">
          <p>{addressProblem}</p>
          <button type="button" onClick={onChangeAddress} className={`mt-1 ${linkButton}`}>
            Change address
          </button>
        </div>
      </Collapse>
    </div>
  );
}

export default function OrderSummary({
  items,
  totals,
  orderType,
  delivery,
  addressProblem,
  canOrder,
  closedText,
  submitting,
  submitError,
  onEditCart,
  onSwitchType,
  onChangeAddress,
  onSwitchToCollection,
}) {
  const shortBy = Math.max(0, minOrder - totals.subtotal);
  const tooBig = cartLimitError(items);

  return (
    <Reveal
      as="aside"
      aria-labelledby="summary-heading"
      from={{ opacity: 0, x: 32 }}
      delay={0.25}
      className="rounded-2xl border border-cocoa/10 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="summary-heading"
          className="font-display text-2xl uppercase text-brand-red"
        >
          Your order
        </h2>
        <button type="button" onClick={onEditCart} className={linkButton}>
          Edit cart
        </button>
      </div>

      <ul className="mt-4 divide-y divide-cocoa/10">
        {items.map((line) => (
          <li
            key={line.lineId}
            className="flex items-start justify-between gap-3 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="font-bold">
                {line.quantity}× {line.name}
              </p>
              {formatModifiers(line.modifiers).map((choice) => (
                <p
                  key={choice.id}
                  className="mt-0.5 leading-snug text-cocoa/70"
                >
                  {choice.title}: {choice.text}
                </p>
              ))}
            </div>
            <span className="shrink-0 font-semibold">
              {formatPrice(line.price * line.quantity)}
            </span>
          </li>
        ))}
      </ul>

      <OrderDetails
        orderType={orderType}
        delivery={delivery}
        addressProblem={addressProblem}
        disabled={submitting}
        onSwitchType={onSwitchType}
        onChangeAddress={onChangeAddress}
      />

      <dl className="mt-4 space-y-2 border-t border-cocoa/10 pt-4">
        <Row
          label="Subtotal"
          value={
            <AnimatedNumber value={totals.subtotal} format={formatPrice} />
          }
        />
        <Row
          label="Service charge"
          value={
            <AnimatedNumber value={totals.serviceCharge} format={formatPrice} />
          }
        />
        {orderType && (
          <Row
            label={
              <TextSwap id={orderType}>
                {orderType === "delivery" ? "Delivery fee" : "Collection"}
              </TextSwap>
            }
            value={
              <TextSwap
                id={
                  totals.deliveryFee > 0 ? `fee-${totals.feeIsEstimate}` : "free"
                }
              >
                {totals.deliveryFee > 0 ? (
                  <>
                    {totals.feeIsEstimate && "From "}
                    <AnimatedNumber
                      value={totals.deliveryFee}
                      format={formatPrice}
                    />
                  </>
                ) : (
                  "Free"
                )}
              </TextSwap>
            }
          />
        )}
        <div className="pt-2">
          <Row
            label="Total"
            value={<AnimatedNumber value={totals.total} format={formatPrice} />}
            strong
          />
        </div>
      </dl>

      <Collapse show={!canOrder}>
        <div
          className="mt-4 rounded-xl border border-brand-yellow bg-brand-yellow/25 px-4 py-3 text-sm"
          role="status"
        >
          <p>
            Delivery orders start at {formatPrice(minOrder)}. Add{" "}
            {formatPrice(shortBy)} more, or{" "}
            <button
              type="button"
              onClick={onSwitchToCollection}
              className="rounded font-bold underline underline-offset-4 transition-colors hover:text-brand-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-red"
            >
              switch to collection
            </button>
            .
          </p>
        </div>
      </Collapse>

      {tooBig && <p role="alert" className="mt-4 text-sm font-semibold text-brand-red">{tooBig}</p>}
      <Collapse show={Boolean(submitError) && !tooBig}>
        <p
          role="alert"
          className="mt-4 rounded-xl bg-brand-red/10 px-4 py-3 text-sm font-semibold text-brand-red"
        >
          {submitError}
        </p>
      </Collapse>

      <Button
        as="button"
        type="submit"
        form="checkout-form"
        size="lg"
        disabled={Boolean(closedText) || !canOrder || submitting || Boolean(tooBig)}
        className="mt-5 w-full"
      >
        {submitting && <SpinnerIcon className="mr-2 size-5 animate-spin" />}
        <TextSwap id={closedText ? "closed" : submitting ? "loading" : "ready"}>
          {closedText ? (
            closedText
          ) : submitting ? (
            "Placing order…"
          ) : (
            <>
              Place order,{" "}
              <AnimatedNumber value={totals.total} format={formatPrice} />
            </>
          )}
        </TextSwap>
      </Button>
      <p className="mt-2 text-center text-xs text-cocoa/60">
        We may call if there is a problem with your order.
      </p>
    </Reveal>
  );
}