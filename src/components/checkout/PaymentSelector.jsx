import Collapse from '../../motion/Collapse';
import { formatCardNumber, formatCvc, formatExpiry } from '../../utils/checkoutValidation';
import ChoiceCard from './ChoiceCard';
import FormField from './FormField';

export default function PaymentSelector({ form }) {
  const { values, setField, bind, error } = form;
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

      {/* The card form slides open when "Pay online" is chosen and closes again for cash. */}
      <Collapse show={values.payment === 'card'}>
        <div className="mt-5 space-y-4">
          <p className="rounded-xl border border-brand-yellow bg-brand-yellow/25 px-4 py-3 text-sm">
            <strong>Demo only.</strong> No payment is taken, and card details are not stored or sent anywhere. For
            testing, use 4242 4242 4242 4242 with any future expiry and any code.
          </p>

          <FormField name="cardName" label="Name on card" error={error('cardName')}>
            {(props) => <input {...props} type="text" autoComplete="cc-name" placeholder="As printed on the card" {...bind('cardName')} />}
          </FormField>

          <FormField name="cardNumber" label="Card number" error={error('cardNumber')}>
            {(props) => (
              <input
                {...props}
                type="text"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="1234 5678 9012 3456"
                {...bind('cardNumber', formatCardNumber)}
              />
            )}
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField name="cardExpiry" label="Expiry" error={error('cardExpiry')}>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM/YY"
                  {...bind('cardExpiry', formatExpiry)}
                />
              )}
            </FormField>
            <FormField name="cardCvc" label="Security code" error={error('cardCvc')}>
              {(props) => (
                <input
                  {...props}
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  placeholder="123"
                  {...bind('cardCvc', formatCvc)}
                />
              )}
            </FormField>
          </div>
        </div>
      </Collapse>
    </fieldset>
  );
}