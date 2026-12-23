import { siteConfig, visitContent } from "../../data/content";
import { formatPrice } from "../../utils/formatPrice";
import { formatModifiers } from "../../utils/modifiers";
import Barcode from "../ui/Barcode";

const { timeZone, address, phone } = visitContent;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
});

function Divider() {
  return (
    <hr className="my-4 border-0 border-t-2 border-dashed border-cocoa/35" />
  );
}

function Line({ label, value, className = "" }) {
  return (
    <div className={`flex items-baseline justify-between gap-4 ${className}`}>
      <dt>{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  );
}

export default function OrderReceipt({ order, paymentLabel }) {
  const isDelivery = order.type === "delivery";
  const placedAt = new Date(order.placedAt);

  return (
    <article
      aria-label="Order receipt"
      className="receipt-paper mx-auto w-full max-w-sm font-receipt text-cocoa"
    >
      <div className="px-6 pb-9 pt-10 sm:px-8">
        <header className="text-center">
          <h3 className="text-2xl font-bold uppercase leading-tight tracking-wide">
            {siteConfig.name}
          </h3>
          <p className="mt-1 text-sm uppercase tracking-[0.2em]">
            Order receipt
          </p>
          <p className="mt-3 text-sm leading-snug">Address: {address}</p>
          <p className="text-sm">Tel: {phone.display}</p>
        </header>

        <Divider />

        <dl className="space-y-1 text-sm">
          <Line
            label={`Date: ${dateFormat.format(placedAt).replaceAll("/", "-")}`}
            value={timeFormat.format(placedAt)}
          />
          <Line
            label="Order:"
            value={order.orderNumber}
            className="font-bold"
          />
          <Line label="Customer:" value={order.customer.name} />
          <Line label="Type:" value={isDelivery ? "Delivery" : "Collection"} />
        </dl>

        <Divider />

        <ul className="space-y-2.5 text-[15px]">
          {order.items.map((line) => (
            <li key={line.lineId}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="min-w-0">
                  {line.quantity} x {line.name}
                </span>
                <span className="shrink-0">
                  {formatPrice(line.price * line.quantity)}
                </span>
              </div>
              {formatModifiers(line.modifiers).map((choice) => (
                <p
                  key={choice.id}
                  className="mt-0.5 pl-4 text-xs leading-snug text-cocoa/70"
                >
                  {choice.title}: {choice.text}
                </p>
              ))}
            </li>
          ))}
        </ul>

        <Divider />

        <dl className="space-y-1 text-sm">
          <Line label="Sub-total" value={formatPrice(order.subtotal)} />
          <Line
            label="Service charge"
            value={formatPrice(order.serviceCharge)}
          />
          <Line
            label={isDelivery ? "Delivery fee" : "Collection"}
            value={
              order.deliveryFee > 0
                ? `${order.feeIsEstimate ? "From " : ""}${formatPrice(order.deliveryFee)}`
                : "Free"
            }
          />
        </dl>

        <hr className="my-3 border-0 border-t-2 border-dashed border-cocoa/35" />

        <dl>
          <Line
            label="Total"
            value={formatPrice(order.total)}
            className="text-xl font-bold sm:text-2xl"
          />
        </dl>

        <Divider />

        <dl className="space-y-1 text-sm">
          <Line label="Payment:" value={paymentLabel} />
        </dl>

        <div className="mt-3 text-sm leading-snug">
          <p className="font-bold">
            {isDelivery ? "Deliver to:" : "Collect from:"}
          </p>
          {isDelivery ? (
            <p>
              {order.address.mode === "eircode"
                ? order.address.fullAddress
                : order.address.street}
              {order.address.landmark && (
                <span className="block text-cocoa/70">
                  {order.address.landmark}
                </span>
              )}
            </p>
          ) : (
            <p>{address}</p>
          )}
        </div>

        {order.notes && (
          <div className="mt-3 text-sm leading-snug">
            <p className="font-bold">Notes:</p>
            <p>{order.notes}</p>
          </div>
        )}

        <Divider />

        <p className="text-center text-3xl font-bold uppercase tracking-wider">
          Thank you
        </p>

        <div className="mt-5 text-center">
          <Barcode
            value={order.orderNumber}
            className="h-14 w-full text-cocoa"
          />
          <p className="mt-1.5 text-xs tracking-[0.3em]">{order.orderNumber}</p>
        </div>
      </div>
    </article>
  );
}
