export const PHONE = '+13063749022';
export const PHONE_PRETTY = '306.374.9022';

// Hours in Saskatoon local time (America/Regina, no DST). 0 = Sunday.
export const HOURS = {
  0: [9 * 60, 17 * 60],
  1: [7 * 60 + 30, 18 * 60],
  2: [7 * 60 + 30, 18 * 60],
  3: [7 * 60 + 30, 18 * 60],
  4: [7 * 60 + 30, 18 * 60],
  5: [7 * 60 + 30, 18 * 60],
  6: [9 * 60, 18 * 60],
};

// Saskatchewan statutory holidays (shop closed).
export const STAT_HOLIDAYS = new Set([
  '2026-12-25', '2027-01-01', '2027-02-15', '2027-03-26', '2027-05-24', '2027-07-01',
  '2027-08-02', '2027-09-06', '2027-10-11', '2027-11-11', '2027-12-25',
]);

const I = {
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
  drop: '<path d="M12 3s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>',
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><path d="M17 5.5 20 9" stroke-width="3"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 3v4.5M12 16.5V21M3 12h4.5M16.5 12H21M5.6 5.6l3.2 3.2M15.2 15.2l3.2 3.2M5.6 18.4l3.2-3.2M15.2 8.8l3.2-3.2"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  gauge: '<path d="M4 18a9 9 0 1 1 16 0"/><path d="m12 13 4-5"/><circle cx="12" cy="13" r="1.5"/>',
  battery: '<rect x="3" y="7" width="16" height="11" rx="2"/><path d="M21 11v3M7 12.5h4M9 10.5v4M14 12.5h2"/>',
  spring: '<path d="M8 3h8M8 21h8M8 6l8 2-8 2 8 2-8 2 8 2-8 2"/>',
  clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10l2 2 4-4M9 16h6"/>',
  align: '<path d="M4 12h16M7 6v12M17 6v12"/><circle cx="7" cy="12" r="2"/><circle cx="17" cy="12" r="2"/>',
  snow: '<path d="M12 2v20M4 7l16 10M20 7 4 17M9 3l3 2 3-2M9 21l3-2 3 2"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/><path d="M7 15h10"/>',
};
export const icon = (k) => `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`;

export const SERVICES = [
  { id: 'seasonal', name: 'Seasonal Package', icon: 'snow', blurb: 'Oil change, tire rotation (on or off rims) and full safety inspection — plus a free car wash this season.', cls: 'feature wide tall', mins: 75 },
  { id: 'oil', name: 'Oil Changes', icon: 'drop', blurb: 'Trusted-brand lubricants with a multi-point inspection every time.', cls: 'wide', mins: 30 },
  { id: 'raptor', name: 'Raptor Lube', icon: 'gauge', blurb: 'The quick-lane oil change when you are short on time.', cls: '', mins: 20 },
  { id: 'brakes', name: 'Brake Repair & Service', icon: 'disc', blurb: 'Pads, rotors, calipers and lines for light-duty vehicles.', cls: 'amber tall', mins: 120 },
  { id: 'tires', name: 'Tires & Seasonal Swaps', icon: 'tire', blurb: 'Michelin, Bridgestone, Goodyear and more — mounting, balancing, flat repair.', cls: '', mins: 60 },
  { id: 'align', name: 'Wheel Alignments', icon: 'align', blurb: 'Four-wheel alignments for longer tire life and straight tracking.', cls: '', mins: 60 },
  { id: 'diag', name: 'Diagnostics', icon: 'gauge', blurb: 'Find it fast, fix it right. Modern scan tools and up-to-date service data.', cls: 'wide', mins: 60 },
  { id: 'electrical', name: 'Electrical', icon: 'bolt', blurb: 'Today\u2019s cars are rolling computers. We fix it right the first time.', cls: '', mins: 90 },
  { id: 'battery', name: 'Batteries & Testing', icon: 'battery', blurb: 'Load testing and installs so -35\u00b0C never strands you.', cls: '', mins: 30 },
  { id: 'suspension', name: 'Struts & Suspension', icon: 'spring', blurb: 'Control starts from the ground up — ride, handling and tire life.', cls: '', mins: 180 },
  { id: 'mechanical', name: 'Mechanical Repair', icon: 'wrench', blurb: 'Squeaks, clunks and bangs on any part of your vehicle.', cls: '', mins: 120 },
  { id: 'inspection', name: 'Pre-Purchase & Safety', icon: 'clip', blurb: 'Know before you buy. A thorough inspection catches problems early.', cls: '', mins: 90 },
  { id: 'fluids', name: 'Preventative Maintenance', icon: 'flask', blurb: 'Transmission, transfer case, differential, coolant and brake flushes.', cls: 'wide', mins: 90 },
];

// Symptom knowledge base for the triage engine. Prices are illustrative ranges for the pitch — to be set by the shop.
export const CONDITIONS = [
  { id: 'pads', title: 'Worn brake pads', zone: 'brakes', svc: 'brakes', urg: 'soon', price: [180, 350], unit: 'per axle',
    kw: ['squeal', 'squeak', 'brake', 'braking', 'stopping', 'high pitch', 'screech'], body: 'Most pads have a built-in wear indicator that squeals when they get thin. Caught now, it\u2019s usually pads only — wait, and rotors join the bill.' },
  { id: 'rotors', title: 'Metal-on-metal rotor damage', zone: 'brakes', svc: 'brakes', urg: 'stop', price: [350, 700], unit: 'per axle',
    kw: ['grind', 'grinding', 'metal', 'scrape', 'scraping', 'brake'], body: 'Grinding usually means the pad material is gone and the backing plate is cutting into the rotor. Stopping distance is compromised — book the earliest slot.' },
  { id: 'warped', title: 'Warped or uneven rotors', zone: 'brakes', svc: 'brakes', urg: 'soon', price: [300, 600], unit: 'per axle',
    kw: ['pulsat', 'shudder', 'pedal', 'vibrat', 'brake', 'braking', 'judder'], body: 'A pulsing pedal or steering shake under braking points to rotor thickness variation — common after hard stops on icy hills.' },
  { id: 'balance', title: 'Tire balance or bent rim', zone: 'tires', svc: 'tires', urg: 'soon', price: [60, 140], unit: 'balance, 4 wheels',
    kw: ['shake', 'shakes', 'wobble', 'highway', 'speed', 'steering wheel', '100', '110', 'circle drive', 'vibrat', 'pothole'], body: 'A shake that appears at highway speed and fades is classic imbalance — often a lost wheel weight or a pothole-bent rim from spring thaw.' },
  { id: 'align', title: 'Wheel alignment out of spec', zone: 'tires', svc: 'align', urg: 'soon', price: [130, 180], unit: 'four-wheel',
    kw: ['pull', 'pulls', 'drift', 'crooked', 'off center', 'off-centre', 'uneven', 'wear', 'curb', 'pothole'], body: 'Pulling or an off-centre wheel means the car is fighting itself — chewing tires and fuel. A four-wheel alignment pays for itself in tire life.' },
  { id: 'battery', title: 'Weak or failing battery', zone: 'battery', svc: 'battery', urg: 'soon', price: [180, 320], unit: 'installed',
    kw: ['start', 'crank', 'slow', 'click', 'clicking', 'dead', 'boost', 'jump', 'cold', 'morning', 'battery'], body: 'Cold cuts battery cranking power dramatically. If it\u2019s slow at -10\u00b0C, it won\u2019t start at -30\u00b0C. A free load test tells you exactly where it stands.' },
  { id: 'alternator', title: 'Charging system / alternator', zone: 'battery', svc: 'electrical', urg: 'soon', price: [450, 900], unit: 'typical',
    kw: ['battery light', 'dim', 'flicker', 'electrical', 'dies', 'stall', 'charging', 'whine', 'radio'], body: 'Dimming lights or a battery warning while driving usually means the alternator isn\u2019t keeping up. Replacing the battery alone won\u2019t fix it.' },
  { id: 'cel', title: 'Check-engine fault code', zone: 'engine', svc: 'diag', urg: 'soon', price: [95, 150], unit: 'diagnostic scan',
    kw: ['check engine', 'engine light', 'cel', 'light on', 'code', 'warning light', 'dash light', 'dashboard'], body: 'The light is a symptom, not a diagnosis. We pull the code, then test to find the actual cause — no parts-cannon guessing.' },
  { id: 'misfire', title: 'Engine misfire', zone: 'engine', svc: 'diag', urg: 'stop', price: [150, 600], unit: 'typical',
    kw: ['rough', 'idle', 'stutter', 'hesitat', 'flashing', 'misfire', 'sputter', 'jerk', 'loss of power', 'power'], body: 'A rough idle or a flashing check-engine light can mean unburnt fuel reaching the catalytic converter — an expensive part to cook. Drive gently and book soon.' },
  { id: 'struts', title: 'Worn struts or shocks', zone: 'suspension', svc: 'suspension', urg: 'soon', price: [500, 1100], unit: 'per pair',
    kw: ['clunk', 'bump', 'bouncy', 'bounce', 'nose dive', 'dive', 'pothole', 'knock', 'rattle', 'float', 'sway'], body: 'Clunks over bumps and a floaty ride mean worn struts or links. They also lengthen stopping distance and cup your tires.' },
  { id: 'coolant', title: 'Coolant leak or overheating', zone: 'fluids', svc: 'fluids', urg: 'stop', price: [150, 900], unit: 'depends on source',
    kw: ['sweet', 'overheat', 'temperature', 'temp gauge', 'steam', 'coolant', 'antifreeze', 'green', 'orange puddle', 'pink'], body: 'A sweet smell or rising temperature gauge is coolant escaping. Overheating can warp a cylinder head — pull over if the gauge climbs.' },
  { id: 'oilleak', title: 'Oil leak', zone: 'fluids', svc: 'mechanical', urg: 'soon', price: [150, 800], unit: 'depends on gasket',
    kw: ['burning', 'oil smell', 'smoke', 'drip', 'puddle', 'brown', 'oil light', 'leak', 'spots'], body: 'Burning smell after a drive is often oil dripping onto the exhaust. Usually a gasket — cheaper to fix before it starves the engine.' },
  { id: 'trans', title: 'Transmission slipping', zone: 'engine', svc: 'fluids', urg: 'soon', price: [180, 300], unit: 'fluid service (diagnose first)',
    kw: ['slip', 'slipping', 'shift', 'shifting', 'gear', 'delayed', 'rpm', 'revs', 'transmission', 'clunk into'], body: 'Flaring RPM or harsh shifts can start with old fluid. Early service is cheap — a rebuild isn\u2019t.' },
  { id: 'cv', title: 'CV axle joint', zone: 'suspension', svc: 'mechanical', urg: 'soon', price: [300, 650], unit: 'per side',
    kw: ['click', 'clicking', 'turning', 'turn', 'corner', 'parking lot', 'popping'], body: 'Clicking during tight turns is the classic sign of a worn outer CV joint — usually from a torn boot letting in road salt.' },
  { id: 'bearing', title: 'Wheel bearing', zone: 'tires', svc: 'mechanical', urg: 'soon', price: [350, 600], unit: 'per wheel',
    kw: ['hum', 'humming', 'growl', 'roar', 'drone', 'louder', 'faster'], body: 'A hum that grows with speed (and changes when you swerve) is often a wheel bearing. Left alone, it can seize.' },
  { id: 'heat', title: 'No heat / weak defrost', zone: 'fluids', svc: 'fluids', urg: 'soon', price: [120, 700], unit: 'typical',
    kw: ['no heat', 'heater', 'cold air', 'defrost', 'defrost', 'fog', 'frost', 'windshield', 'blower'], body: 'In a Saskatoon winter, defrost is a safety system. Low coolant, a stuck thermostat or a blend door are the usual suspects.' },
  { id: 'tiresworn', title: 'Tires worn or wrong season', zone: 'tires', svc: 'tires', urg: 'soon', price: [600, 1400], unit: 'set of 4',
    kw: ['winter', 'snow', 'slippery', 'slide', 'bald', 'tread', 'traction', 'ice', 'icy', 'flat', 'nail', 'puncture'], body: 'All-seasons harden below 7\u00b0C. Winter tires cut stopping distance on ice dramatically — and a nail is usually a quick patch.' },
  { id: 'steering', title: 'Power steering', zone: 'suspension', svc: 'mechanical', urg: 'soon', price: [150, 900], unit: 'typical',
    kw: ['whine', 'heavy steering', 'hard to steer', 'stiff', 'groan', 'steering'], body: 'A whine when turning or heavy steering in the cold points to fluid, a pump or a rack. Easy to check while you wait.' },
  { id: 'maint', title: 'Routine maintenance due', zone: 'fluids', svc: 'seasonal', urg: 'ok', price: [70, 140], unit: 'seasonal package',
    kw: ['oil change', 'maintenance', 'due', 'sticker', 'service', 'tune', 'checkup', 'check up', 'inspection', 'road trip', 'lake'], body: 'Heading to the lake or the in-laws? The seasonal package covers oil, rotation and a full safety inspection in one visit.' },
];

export const CHIP_SYMPTOMS = [
  'Squeal when braking', 'Grinding noise', 'Shakes on the highway', 'Pulls to one side', 'Slow to start in the cold',
  'Check engine light', 'Clunk over bumps', 'Sweet smell', 'Clicking when turning', 'No heat', 'Hum that gets louder',
];

export const ZONES = {
  brakes: { code: 'Z-01', title: 'Brakes', body: 'Pads, rotors, calipers and lines. Saskatoon\u2019s salt and freeze-thaw cycles chew through hardware faster than the manual expects.', chips: ['Squeal when braking', 'Grinding noise', 'Pedal pulses'], svc: 'brakes' },
  tires: { code: 'Z-02', title: 'Tires & Alignment', body: 'Seasonal swaps, balancing and four-wheel alignment. Pothole season is real — so is the tire wear that follows.', chips: ['Shakes on the highway', 'Pulls to one side', 'Hum that gets louder'], svc: 'tires' },
  engine: { code: 'Z-03', title: 'Engine & Diagnostics', body: 'Check-engine lights, misfires and drivability. Modern scan tools, Red Seal judgement.', chips: ['Check engine light', 'Rough idle', 'Loss of power'], svc: 'diag' },
  battery: { code: 'Z-04', title: 'Battery & Electrical', body: 'At -30\u00b0C a battery delivers a fraction of its summer power. We load-test before winter does it for you.', chips: ['Slow to start in the cold', 'Dim lights', 'Battery light on'], svc: 'battery' },
  suspension: { code: 'Z-05', title: 'Struts & Suspension', body: 'Clunks, bounces and wander. Healthy suspension stops shorter and saves tires.', chips: ['Clunk over bumps', 'Clicking when turning', 'Bouncy ride'], svc: 'suspension' },
  fluids: { code: 'Z-06', title: 'Oil & Fluids', body: 'Oil, coolant, transmission, differential and brake fluid — the lifeblood checks that prevent the big bills.', chips: ['Sweet smell', 'Oil leak spots', 'No heat'], svc: 'oil' },
};

export const REVIEWS = [
  { n: 'Ohad Okon', t: 'Unlike their competitors they will never charge you for anything without first explicitly asking you if it\u2019s ok and explaining why it\u2019s necessary.' },
  { n: 'Paul Miazga', t: 'Straightforward work, excellent service and always at a reasonable price; no extra work done to pad the bill.' },
  { n: 'Emily Sulatyski', t: 'I called them from the road on Friday\u2026 Dennis assured me they would take care of it, and they did! I was on the road by 4:30.' },
  { n: 'Garrett Fisher', t: 'I\u2019ve been a mechanic over 15 years and I am impressed with their service.' },
  { n: 'Carms 58', t: 'Our whole family has been coming here for almost 10 years. Honest and efficient service at a reasonable price.' },
  { n: 'Murray Helmer', t: 'Super impressed with the prices and staff. Thank you for checking everything over. Only place I\u2019ll go from now on!!' },
  { n: 'Samerz360', t: 'Good turnaround time and prices, receptionists are helpful for someone like me who doesn\u2019t know much about my car :)' },
  { n: 'Lauren Jarvis', t: 'Excellent, trustworthy service. Located conveniently on Preston, connected to Petro in the Market Mall parking lot.' },
];

const photo = (bg, inner) => `<svg viewBox="0 0 96 72" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g${bg.slice(1)}" cx="40%" cy="40%"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#050708"/></radialGradient></defs><rect width="96" height="72" fill="url(#g${bg.slice(1)})"/>${inner}</svg>`;

export const INSPECTION = [
  { id: 'fpads', light: 'red', name: 'Front brake pads — 2 mm', note: 'Below 3 mm minimum. Rotors still in spec if done now.', price: 289.95,
    img: photo('#3a2a24', '<circle cx="48" cy="36" r="30" fill="#5d5a58"/><circle cx="48" cy="36" r="10" fill="#222"/><rect x="62" y="16" width="16" height="40" rx="4" fill="#2b1a15"/><rect x="64" y="20" width="4" height="32" fill="#ff5a4e"/>') },
  { id: 'battery', light: 'yellow', name: 'Battery — 58% @ load test', note: 'Will likely struggle below -25\u00b0C this winter.', price: 219.95,
    img: photo('#24303a', '<rect x="20" y="22" width="56" height="36" rx="4" fill="#1a1f24" stroke="#4fd8ff"/><rect x="28" y="16" width="8" height="6" fill="#888"/><rect x="60" y="16" width="8" height="6" fill="#888"/><rect x="26" y="40" width="26" height="8" fill="#ffb02e"/>') },
  { id: 'cabin', light: 'yellow', name: 'Cabin air filter', note: 'Heavily loaded with dust and leaves. Affects defrost airflow.', price: 59.95,
    img: photo('#3a3424', '<g stroke="#6b5a36" stroke-width="3">' + Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 8} 14v44"/>`).join('') + '</g><circle cx="40" cy="30" r="6" fill="#4a3a20"/><circle cx="60" cy="44" r="5" fill="#4a3a20"/>') },
  { id: 'wipers', light: 'yellow', name: 'Wiper blades', note: 'Streaking and torn edge on driver side.', price: 39.95,
    img: photo('#20303a', '<path d="M10 60 L86 20" stroke="#111" stroke-width="5"/><path d="M14 58 L84 22" stroke="#555" stroke-width="2" stroke-dasharray="6 3"/>') },
  { id: 'coolant', light: 'green', name: 'Coolant protection to -45\u00b0C', note: 'Good to go. Nothing needed.', price: 0,
    img: photo('#173a2c', '<rect x="34" y="12" width="28" height="50" rx="6" fill="#0d1f19" stroke="#3dffb4"/><rect x="36" y="30" width="24" height="30" rx="4" fill="#3dffb4" opacity=".6"/>') },
  { id: 'rtires', light: 'green', name: 'Winter tires — 8/32"', note: 'Good tread. We\u2019ll re-check at spring swap.', price: 0,
    img: photo('#1f2a2a', '<circle cx="48" cy="36" r="30" fill="#151515"/><g stroke="#333" stroke-width="4">' + Array.from({ length: 10 }, (_, i) => `<path d="M48 36 L${48 + 30 * Math.cos(i * 0.628)} ${36 + 30 * Math.sin(i * 0.628)}"/>`).join('') + '</g><circle cx="48" cy="36" r="16" fill="#777"/>') },
];

export const TRACKER_MSGS = [
  'Hi Sam — Jordan here. Your Civic is checked in. Grab a coffee at Market Mall, we\u2019ll text you as we go.',
  'Running the 40-point inspection now. Photos incoming.',
  'Inspection\u2019s done. Front pads are down to 2 mm — photos attached. Approve what you want, decline what you don\u2019t. No pressure.',
  'Got your OK. Your Civic is on the hoist in bay 3.',
  'Work complete. Quick road test on Preston to make sure it\u2019s perfect.',
  'All done! Shuttle is heading your way. Pay on your phone or at the counter.',
];
