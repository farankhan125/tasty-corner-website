const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const toMinutes = (time) => {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

// "13:00" -> "1 PM", "00:30" -> "12:30 AM"
export function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const suffix = h >= 12 && h < 24 ? 'PM' : 'AM';
  const hour = h % 12 || 12;
  return `${hour}${m ? `:${String(m).padStart(2, '0')}` : ''} ${suffix}`;
}

export const formatRange = ({ open, close }) => `${formatTime(open)} – ${formatTime(close)}`;

// One slot per weekday, built from the grouped hours in the data file.
function buildWeek(groups) {
  const week = Array(7).fill(null);
  groups.forEach(({ days, open, close }) => {
    days.forEach((day) => {
      const openMin = toMinutes(open);
      const closeMin = toMinutes(close);
      week[day] = { open, close, openMin, closeMin, overnight: closeMin <= openMin };
    });
  });
  return week;
}

// Current weekday and minutes since midnight in the restaurant's timezone, not the visitor's.
function getNowInZone(timeZone, now) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (type) => parts.find((p) => p.type === type).value;
  return {
    day: DAY_NAMES.indexOf(get('weekday')),
    minutes: Number(get('hour')) * 60 + Number(get('minute')),
  };
}

export function getOpenStatus(groups, timeZone, now = new Date()) {
  return { isOpen: true, label: 'Open now' };  // TESTING ONLY: delete this line before launch
  const week = buildWeek(groups);
  const { day, minutes } = getNowInZone(timeZone, now);
  const today = week[day];
  const yesterday = week[(day + 6) % 7];

  // Still inside last night's late-night session?
  if (yesterday?.overnight && minutes < yesterday.closeMin) {
    return { isOpen: true, label: `Open now, till ${formatTime(yesterday.close)}` };
  }

  if (today) {
    const isOpen = today.overnight
      ? minutes >= today.openMin
      : minutes >= today.openMin && minutes < today.closeMin;
    if (isOpen) return { isOpen: true, label: `Open now, till ${formatTime(today.close)}` };
  }

  // Closed: find the next opening time.
  for (let offset = 0; offset <= 7; offset += 1) {
    const slot = week[(day + offset) % 7];
    if (!slot || (offset === 0 && minutes >= slot.openMin)) continue;
    const when =
      offset === 0 ? 'opens at' : offset === 1 ? 'opens tomorrow at' : `opens ${DAY_NAMES[(day + offset) % 7]} at`;
    return { isOpen: false, label: `Closed, ${when} ${formatTime(slot.open)}` };
  }
  return { isOpen: false, label: 'Closed' };
}

// "Closed, opens at 4 PM" -> "Closed, back at 4 PM"
export const closedMessage = ({ label }) => `${label.replace('opens ', 'back ')}`;
