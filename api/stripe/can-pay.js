// Asked when the customer presses "Pay": no money is taken while we're closed.
import { HOURS, TIME_ZONE } from '../../src/data/hours.js';
import { getOpenStatus } from '../../src/utils/openingHours.js';

export default function handler(req, res) {
  const { isOpen, label } = getOpenStatus(HOURS, TIME_ZONE);
  res.status(200).json({ isOpen, label });
}
