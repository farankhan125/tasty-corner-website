import ChoiceCard from './ChoiceCard';

export default function PaymentSelector({ form }) {
  const { values, setField } = form;
  const cashTitle = values.type === 'delivery' ? 'Cash on delivery' : 'Pay at collection';

  return (
    <fieldset>
      <legend className="sr-only">Payment method</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceCard
          name="payment"
          value="cash"
          checked={values.payment === 'cash'}
          onChange={() => setField('payment', 'cash')}
          icon="💵"
          title={cashTitle}
          text="Pay with cash"
        />
        <ChoiceCard
          name="payment"
          value="card"
          checked={values.payment === 'card'}
          onChange={() => setField('payment', 'card')}
          icon="💳"
          title="Pay online"
          text="Debit or credit card"
        />
      </div>

      {values.payment === 'card' && (
        <p className="mt-4 text-sm text-cocoa/70">You’ll enter your card details on Stripe’s secure payment page.</p>
      )}
    </fieldset>
  );
}