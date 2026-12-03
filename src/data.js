export const PHONE = '+13063749022';
export const PHONE_PRETTY = '306.374.9022';
export const TC_RECALLS = 'https://tc.canada.ca/en/road-transportation/defects-recalls-vehicles-tires-child-car-seats';

// Sample availability for the booking walkthrough only. These are NOT the shop's hours.
// 0 = Sunday. Minutes after midnight, Saskatoon time.
export const SAMPLE_HOURS = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((d) => [d, [9 * 60, 16 * 60]]));

// Saskatchewan statutory holidays (no sample times offered).
export const STAT_HOLIDAYS = new Set([
  '2026-12-25', '2027-01-01', '2027-02-15', '2027-03-26', '2027-05-24', '2027-07-01',
  '2027-08-02', '2027-09-06', '2027-10-11', '2027-11-11', '2027-12-25',
]);

// One stroke icon set (24px grid, 2px stroke), drawn for this project.
const I = {
  disc: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M15 3.5a9 9 0 0 1 5.5 5.5"/>',
  battery: '<rect x="2.5" y="7" width="19" height="12" rx="2"/><path d="M6.5 7V5h3v2M14.5 7V5h3v2M6 13h4M14 13h4M16 11v4"/>',
  tire: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="14" r="3.5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
};
export const icon = (k) => (I[k] ? `<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>` : '');

// Service names as listed on the shop's current website. Descriptions are neutral and make no offers.
export const SERVICES = [
  { id: 'seasonal', name: 'Seasonal Package', icon: '', blurb: 'Oil change, tire rotation and a safety inspection in one visit.', mins: 75 },
  { id: 'oil', name: 'Oil Changes', icon: '', blurb: 'Oil and filter change with a visual check of the basics.', mins: 30 },
  { id: 'raptor', name: 'Raptor Lube', icon: '', blurb: 'Quick oil change for when you are short on time.', mins: 20 },
  { id: 'brakes', name: 'Brake Repair & Service', icon: 'disc', blurb: 'Pads, rotors, calipers and lines.', mins: 120 },
  { id: 'tires', name: 'Tires & Seasonal Swaps', icon: 'tire', blurb: 'Mounting, balancing, flat repair and seasonal changeovers.', mins: 60 },
  { id: 'align', name: 'Wheel Alignments', icon: 'tire', blurb: 'Four-wheel alignment for straight tracking and even tire wear.', mins: 60 },
  { id: 'diag', name: 'Diagnostics', icon: '', blurb: 'Warning lights, drivability problems and fault codes.', mins: 60 },
  { id: 'electrical', name: 'Electrical', icon: 'battery', blurb: 'Charging, starting and wiring problems.', mins: 90 },
  { id: 'battery', name: 'Batteries & Testing', icon: 'battery', blurb: 'Battery load testing and replacement.', mins: 30 },
  { id: 'suspension', name: 'Struts & Suspension', icon: '', blurb: 'Ride, handling and steering components.', mins: 180 },
  { id: 'mechanical', name: 'Mechanical Repair', icon: 'wrench', blurb: 'Squeaks, clunks and leaks anywhere on the vehicle.', mins: 120 },
  { id: 'inspection', name: 'Pre-Purchase & Safety', icon: '', blurb: 'An inspection before you buy, or before a long trip.', mins: 90 },
  { id: 'fluids', name: 'Preventative Maintenance', icon: '', blurb: 'Transmission, differential, coolant and brake fluid services.', mins: 90 },
];

// Symptom knowledge base for the triage demo. Price ranges are illustrative placeholders for the shop to set.
// urg: 'stop' = potentially unsafe, put safety first; 'soon' = get it checked soon; 'ok' = routine.
export const CONDITIONS = [
  { id: 'brakefail', title: 'Brake system problem', svc: 'brakes', urg: 'stop',
    kw: ['no brakes', 'brake failure', 'pedal to the floor', 'pedal sinks', 'soft pedal', 'spongy', 'brakes failed', 'won t stop'],
    body: 'A soft, sinking or unresponsive brake pedal can mean a fluid leak or hydraulic fault.',
    next: 'Stop somewhere safe as soon as you can and don\u2019t keep driving. Call roadside assistance or a tow, then call the shop for advice.' },
  { id: 'rotors', title: 'Brake pads worn through', svc: 'brakes', urg: 'stop', price: [350, 700], unit: 'per axle',
    kw: ['grind', 'grinding', 'metal', 'scrape', 'scraping', 'brake'],
    body: 'Grinding when you brake often means the pad material is gone and metal is contacting the rotor.',
    next: 'Braking may be weaker than normal. If the pedal feels soft, the car pulls, or stopping takes longer, stop somewhere safe and arrange a tow instead of driving in. Call the shop for advice.' },
  { id: 'pads', title: 'Brake pads getting thin', svc: 'brakes', urg: 'soon', price: [180, 350], unit: 'per axle',
    kw: ['squeal', 'squeak', 'brake', 'braking', 'stopping', 'high pitch', 'screech'],
    body: 'Many pads have a wear indicator that squeals when they get thin. Caught early, it\u2019s often pads only.' },
  { id: 'warped', title: 'Uneven brake rotors', svc: 'brakes', urg: 'soon', price: [300, 600], unit: 'per axle',
    kw: ['pulsat', 'shudder', 'pedal', 'vibrat', 'braking', 'judder', 'pedal pulses'],
    body: 'A pulsing pedal or steering shake under braking can point to rotor thickness variation.' },
  { id: 'balance', title: 'Tire balance or bent rim', svc: 'tires', urg: 'soon', price: [60, 140], unit: 'balance, 4 wheels',
    kw: ['shake', 'shakes', 'wobble', 'highway', 'speed', 'steering wheel', '100', '110', 'circle drive', 'vibrat', 'pothole'],
    body: 'A shake that shows up at highway speed is often a lost wheel weight or a rim bent by a pothole.' },
  { id: 'align', title: 'Wheel alignment out of spec', svc: 'align', urg: 'soon', price: [130, 180], unit: 'four-wheel',
    kw: ['pull', 'pulls', 'drift', 'crooked', 'off center', 'off-centre', 'uneven', 'wear', 'curb', 'pothole', 'one side'],
    body: 'Pulling or an off-centre steering wheel usually means alignment, and it wears tires faster.' },
  { id: 'battery', title: 'Weak battery', svc: 'battery', urg: 'soon', price: [180, 320], unit: 'installed',
    kw: ['start', 'won t start', 'wont start', 'no start', 'not starting', 'crank', 'slow', 'click', 'clicking', 'dead', 'boost', 'jump', 'cold', 'cold night', 'overnight', 'morning', 'battery'],
    body: 'Cold weather cuts battery power sharply. A battery that is slow at \u221210\u00b0C may not start the car at \u221230\u00b0C.',
    next: 'Avoid cranking over and over. A boost or roadside assistance may get you going. After that, have the battery and charging system tested. On cold nights, plugging in the block heater helps.' },
  { id: 'alternator', title: 'Charging system or alternator', svc: 'electrical', urg: 'soon', price: [450, 900], unit: 'typical',
    kw: ['battery light', 'dim', 'flicker', 'electrical', 'dies', 'stall', 'charging', 'whine', 'radio', 'dim lights'],
    body: 'Dimming lights or a battery warning while driving can mean the alternator isn\u2019t keeping up. A new battery alone won\u2019t fix that.' },
  { id: 'cel', title: 'Check-engine fault code', svc: 'diag', urg: 'soon', price: [95, 150], unit: 'diagnostic scan',
    kw: ['check engine', 'engine light', 'cel', 'light on', 'code', 'warning light', 'dash light', 'dashboard'],
    body: 'The light is a symptom, not a diagnosis. The code points to where testing should start.' },
  { id: 'misfire', title: 'Engine misfire', svc: 'diag', urg: 'stop', price: [150, 600], unit: 'typical',
    kw: ['rough', 'idle', 'stutter', 'hesitat', 'flashing', 'misfire', 'sputter', 'jerk', 'loss of power'],
    body: 'A rough idle, or a flashing check-engine light, can mean a misfire that may damage the catalytic converter.',
    next: 'If the check-engine light is flashing, ease off and avoid hard acceleration. Get professional advice before driving far. A tow may be safer than driving in.' },
  { id: 'struts', title: 'Worn struts or shocks', svc: 'suspension', urg: 'soon', price: [500, 1100], unit: 'per pair',
    kw: ['clunk', 'bump', 'bouncy', 'bounce', 'nose dive', 'dive', 'knock', 'rattle', 'float', 'sway'],
    body: 'Clunks over bumps and a floaty ride can mean worn struts or links, which also affect braking and tire wear.' },
  { id: 'coolant', title: 'Coolant leak or overheating', svc: 'fluids', urg: 'stop', price: [150, 900], unit: 'depends on source',
    kw: ['sweet', 'overheat', 'temperature', 'temp gauge', 'steam', 'coolant', 'antifreeze', 'sweet smell'],
    body: 'A sweet smell, steam or a rising temperature gauge usually means coolant is escaping. Overheating can damage the engine.',
    next: 'If the temperature gauge is high, a warning light is on, or you see steam, pull over safely and switch off the engine. Don\u2019t open the radiator cap while it\u2019s hot. Ask about a tow before driving further.' },
  { id: 'fuel', title: 'Possible fuel leak', svc: 'mechanical', urg: 'stop',
    kw: ['gas smell', 'fuel smell', 'smell gas', 'smell fuel', 'fuel leak', 'gas leak'],
    body: 'A strong fuel smell can mean a leak, which is a fire risk.',
    next: 'Stop somewhere safe, switch off the engine, move away from the vehicle and don\u2019t smoke nearby. If you see fuel pooling or smell it strongly, call 911. Arrange a tow rather than driving.' },
  { id: 'oilleak', title: 'Oil leak', svc: 'mechanical', urg: 'soon', price: [150, 800], unit: 'depends on gasket',
    kw: ['burning', 'oil smell', 'drip', 'puddle', 'brown', 'leak', 'spots', 'oil leak'],
    body: 'A burning smell after driving is often oil dripping onto a hot exhaust, usually from a gasket.' },
  { id: 'trans', title: 'Transmission slipping', svc: 'fluids', urg: 'soon', price: [180, 300], unit: 'fluid service (diagnose first)',
    kw: ['slip', 'slipping', 'shift', 'shifting', 'gear', 'delayed', 'rpm', 'revs', 'transmission'],
    body: 'Flaring revs or harsh shifts can start with old fluid, and should be diagnosed before anything is replaced.' },
  { id: 'cv', title: 'CV axle joint', svc: 'mechanical', urg: 'soon', price: [300, 650], unit: 'per side',
    kw: ['click', 'clicking', 'turning', 'turn', 'corner', 'parking lot', 'popping'],
    body: 'Clicking during tight turns is a common sign of a worn outer CV joint, often from a torn boot.' },
  { id: 'bearing', title: 'Wheel bearing', svc: 'mechanical', urg: 'soon', price: [350, 600], unit: 'per wheel',
    kw: ['hum', 'humming', 'growl', 'roar', 'drone', 'louder', 'faster'],
    body: 'A hum that grows with speed, and changes when you steer, is often a wheel bearing.' },
  { id: 'heat', title: 'No heat or weak defrost', svc: 'fluids', urg: 'soon', price: [120, 700], unit: 'typical',
    kw: ['no heat', 'heater', 'cold air', 'defrost', 'fog', 'frost', 'windshield', 'blower'],
    body: 'In a Saskatoon winter, defrost is a safety system. Low coolant, a thermostat or a blend door are common causes.',
    next: 'Don\u2019t drive if you can\u2019t clear the windshield. Otherwise, get it checked soon.' },
  { id: 'tiresworn', title: 'Tires worn or wrong season', svc: 'tires', urg: 'soon', price: [600, 1400], unit: 'set of 4',
    kw: ['winter', 'snow', 'slippery', 'slide', 'bald', 'tread', 'traction', 'ice', 'icy', 'flat', 'nail', 'puncture'],
    body: 'All-season tires harden in the cold. A nail is often a simple repair if it\u2019s in the tread.' },
  { id: 'steering', title: 'Power steering', svc: 'mechanical', urg: 'soon', price: [150, 900], unit: 'typical',
    kw: ['whine', 'heavy steering', 'hard to steer', 'stiff', 'groan', 'steering'],
    body: 'A whine when turning or heavy steering in the cold can point to fluid, a pump or the rack.' },
  { id: 'maint', title: 'Routine maintenance due', svc: 'seasonal', urg: 'ok', price: [70, 140], unit: 'seasonal package',
    kw: ['oil change', 'maintenance', 'due', 'sticker', 'service', 'tune', 'checkup', 'check up', 'inspection', 'road trip', 'lake'],
    body: 'Oil, a tire rotation and a safety check can usually be done in one visit.' },
];

export const CHIP_SYMPTOMS = [
  'Squeal when braking', 'Grinding when braking', 'Shakes on the highway', 'Pulls to one side', 'Slow to start in the cold',
  'Check engine light', 'Clunk over bumps', 'Sweet smell', 'Clicking when turning', 'No heat', 'Hum that gets louder',
];

export const ZONES = {
  brakes: { title: 'Brakes', body: 'Pads, rotors, calipers and lines. Road salt and freeze-thaw cycles are hard on brake hardware.', chips: ['Squeal when braking', 'Grinding when braking', 'Pedal pulses'], svc: 'brakes' },
  tires: { title: 'Tires & alignment', body: 'Seasonal swaps, balancing and alignment. Pothole season shows up in tire wear.', chips: ['Shakes on the highway', 'Pulls to one side', 'Hum that gets louder'], svc: 'tires' },
  engine: { title: 'Engine', body: 'Check-engine lights, misfires and drivability problems.', chips: ['Check engine light', 'Rough idle', 'Loss of power'], svc: 'diag' },
  battery: { title: 'Battery & electrical', body: 'At \u221230\u00b0C a battery has a fraction of its summer cranking power.', chips: ['Slow to start in the cold', 'Dim lights', 'Battery light on'], svc: 'battery' },
  suspension: { title: 'Suspension', body: 'Clunks, bounces and wander affect braking and tire wear.', chips: ['Clunk over bumps', 'Clicking when turning', 'Bouncy ride'], svc: 'suspension' },
  fluids: { title: 'Oil & fluids', body: 'Oil, coolant, transmission, differential and brake fluid.', chips: ['Sweet smell', 'Oil leak spots', 'No heat'], svc: 'oil' },
};

const photo = (bg, inner) => `<svg viewBox="0 0 96 72" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="g${bg.slice(1)}" cx="40%" cy="40%"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#050708"/></radialGradient></defs><rect width="96" height="72" fill="url(#g${bg.slice(1)})"/>${inner}</svg>`;

// Sample inspection for a fictional vehicle. Prices are placeholders.
export const INSPECTION = [
  { id: 'fpads', light: 'red', name: 'Front brake pads at 2 mm', note: 'Below 3 mm. Rotors measured within spec.', price: 289.95,
    img: photo('#3a2a24', '<circle cx="48" cy="36" r="30" fill="#5d5a58"/><circle cx="48" cy="36" r="10" fill="#222"/><rect x="62" y="16" width="16" height="40" rx="4" fill="#2b1a15"/><rect x="64" y="20" width="4" height="32" fill="#ff5a4e"/>') },
  { id: 'battery', light: 'yellow', name: 'Battery at 58% on load test', note: 'May struggle in deep cold.', price: 219.95,
    img: photo('#24303a', '<rect x="20" y="22" width="56" height="36" rx="4" fill="#1a1f24" stroke="#4fd8ff"/><rect x="28" y="16" width="8" height="6" fill="#888"/><rect x="60" y="16" width="8" height="6" fill="#888"/><rect x="26" y="40" width="26" height="8" fill="#ffb02e"/>') },
  { id: 'cabin', light: 'yellow', name: 'Cabin air filter', note: 'Loaded with dust and leaves. Affects defrost airflow.', price: 59.95,
    img: photo('#3a3424', '<g stroke="#6b5a36" stroke-width="3">' + Array.from({ length: 9 }, (_, i) => `<path d="M${14 + i * 8} 14v44"/>`).join('') + '</g><circle cx="40" cy="30" r="6" fill="#4a3a20"/><circle cx="60" cy="44" r="5" fill="#4a3a20"/>') },
  { id: 'wipers', light: 'yellow', name: 'Wiper blades', note: 'Streaking, torn edge on driver side.', price: 39.95,
    img: photo('#20303a', '<path d="M10 60 L86 20" stroke="#111" stroke-width="5"/><path d="M14 58 L84 22" stroke="#555" stroke-width="2" stroke-dasharray="6 3"/>') },
  { id: 'coolant', light: 'green', name: 'Coolant protection to \u221245\u00b0C', note: 'No action needed.', price: 0,
    img: photo('#173a2c', '<rect x="34" y="12" width="28" height="50" rx="6" fill="#0d1f19" stroke="#3dffb4"/><rect x="36" y="30" width="24" height="30" rx="4" fill="#3dffb4" opacity=".6"/>') },
  { id: 'rtires', light: 'green', name: 'Winter tires at 8/32"', note: 'Good tread. Re-check at the spring swap.', price: 0,
    img: photo('#1f2a2a', '<circle cx="48" cy="36" r="30" fill="#151515"/><g stroke="#333" stroke-width="4">' + Array.from({ length: 10 }, (_, i) => `<path d="M48 36 L${48 + 30 * Math.cos(i * 0.628)} ${36 + 30 * Math.sin(i * 0.628)}"/>`).join('') + '</g><circle cx="48" cy="36" r="16" fill="#777"/>') },
];

export const TRACKER_MSGS = [
  'Service desk: your Civic is checked in. We\u2019ll text updates as the work moves along.',
  'Inspection under way. Photos to follow.',
  'Inspection done. Front pads are at 2 mm, photos attached. Approve or decline each item.',
  'Thanks. Approved items are scheduled and the car is in the bay.',
  'Work complete. Short road test now.',
  'Ready for pickup. The invoice lists only the items you approved.',
];
