import { formatPrice } from '../../utils/formatPrice';
import { baseFee, baseKm, extraPerKm, maxKm } from '../../utils/pricing';
import ChoiceCard from './ChoiceCard';

export default function OrderTypeSelector({ value, onChange }) {
  return (
    <fieldset>
      <legend className="sr-only">How would you like your order?</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceCard
          name="orderType"
          value="delivery"
          checked={value === 'delivery'}
          onChange={() => onChange('delivery')}
          icon="🛵"
          title="Delivery"
          text="Delivery to your doorstep"
        />
        <ChoiceCard
          name="orderType"
          value="collection"
          checked={value === 'collection'}
          onChange={() => onChange('collection')}
          icon="🛍️"
          title="Collection"
          text="Ready at our counter"
        />
      </div>
    </fieldset>
  );
}