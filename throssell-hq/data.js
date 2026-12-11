// data.js — every number the model uses, where it came from, and what is still open.
// Source: Backyard Design Brief, revision 5 December 2026. All sizes in millimetres.
// Axes: x from the garage / granny flat wall that faces the pool (0) toward the pool.
//       y from the alfresco tile edge (0) toward the rear boundary.
//       z from the top of the pool beam (0) upward.

export const NAME = 'THROSSELL HQ'; // the page's name, in capitals everywhere it shows (6 Dec 2026). Script text reads it from here; index.html and manifest.json carry the same letters.

export const HW = 20; // house-wall measurements + 20 = alfresco-edge measurements (brief s4, direction unverified)

// PART 12 (11 Dec 2026): Dad's backyard record (reference-from-dad/09) is newer than the brief. Its DECIDED items are the
// defaults below; the brief's older values stay as choices under Options. See opening-rounds/dad-record-2026-12-11/CHANGES.md.
export const DEFAULTS = {
  fence: 970, surround: 1668, innerBed: 300, bowl: 900, screenEnd: 20209,
  boards: 2715, sauna: 'adv', paving: 6132, posts: 2400,
};

export const OPTIONS = [
  { key: 'fence', label: 'Glass fence, distance from pool edge', sec: '10.2, 10.5', choices: [
    { v: 970, l: '970', s: 'Latest provisional' }, { v: 1100, l: '1,100', s: 'Earlier alternative' }] },
  { key: 'surround', label: 'Water feature stone circle', sec: '12.3', choices: [
    { v: 1668, l: '1,668', s: 'Latest working' }, { v: 1880, l: '1,880', s: 'Earlier Option A1' }] },
  { key: 'bowl', label: 'Water bowl diameter', sec: '12.2', choices: [
    { v: 900, l: '900', s: 'Mock-up size' }, { v: 1200, l: '1,200', s: 'Top of range' }] },
  { key: 'innerBed', label: 'Garden bed between rear deck and finger fence', sec: '14.2', choices: [
    { v: 300, l: '300', s: 'Earlier working plan; your record\'s provisional 1,300 to the lawn' }, { v: 400, l: '400', s: 'Top of range' },
    { v: 450, l: '450', s: 'Your record\'s paving sum (11 Dec 2026)' }] },
  { key: 'paving', label: 'Rear paving past the granny flat', sec: '15.2', choices: [
    { v: 6132, l: '6,132', s: 'Your record (11 Dec 2026)' },
    { v: 6100, l: '6,100', s: 'Brief nominal' }, { v: 6034, l: '6,034', s: 'Earlier calculation' },
    { v: 6083, l: '6,083', s: 'Measured sum' }, { v: 6309, l: '6,309', s: 'Later estimate' },
    { v: 6350, l: '6,350', s: 'Early estimate' }] },
  { key: 'sauna', label: 'Sauna size', sec: '19.3, 19.4', choices: [
    { v: 'adv', l: 'Advertised', s: '1,960 × 2,060 × 2,300' }, { v: 'tech', l: 'Technical drawing', s: '1,900 × 2,035 × 2,280' }] },
  { key: 'screenEnd', label: 'Boundary screen ends at', sec: '22.6', choices: [
    { v: 20209, l: '20,209', s: 'Your record (11 Dec 2026)' },
    { v: 20240, l: '20,240', s: 'Brief\'s later measurement' }, { v: 17248, l: '17,248', s: 'Earlier plan' }] },
  { key: 'boards', label: 'Screen boards', sec: '22.4', choices: [
    { v: 2715, l: '2,700 + 15 fascia', s: 'Your record (11 Dec 2026): top level with the brick cap, 2,820 above the pump slab' },
    { v: 2700, l: '2,700 from 300 up', s: 'Current planning intention' }, { v: 3000, l: '3,000 from 250 up', s: 'Earlier discussion' }] },
  { key: 'posts', label: 'Screen post spacing', sec: '23.2', choices: [
    { v: 2400, l: '2,400', s: 'Considered' }, { v: 1200, l: '1,200', s: 'Considered' }] },
];

// Values the brief does not give. Drawn so the model can exist; each is in the questions list.
export const PLACEHOLDER = {
  poolCornerR: 300, waterBelowBeam: 100, beamWidth: 300,
  fenceH: 1200, glassT: 12, fingerW: 50, fingerT: 16, fingerGap: 90, fingerBarrelGap: 50,
  boundaryFenceT: 40, privacyFenceH: 1800,
  garageDepth: 7070, houseDepth: 25200, recessDepth: 240,   // garage wing 7,070 and shower recess 240 deep from Dad's ground floor plan (8 Dec 2026); house depth still scaled from an aerial picture
  kitchenWin0: 1215, kitchenWin1: 4390, upperFrontBack: 3600, balconyOut: 1400, balconyRoofOver: 250, upperDoor0: 1541, upperDoor1: 4390, alfrescoRoofOut: 1200, pumpW: 1550, pumpD: 1610,   // PART 10 (11 Dec 2026): kitchen window 3,175 to the corner post (ground plan, written); upper floor plan: balcony 1,400 cantilever, roof over it, sliding doors about 3,600 back (hand-marked), door/window 2,849 from 1,541; alfresco roof 1,200 past the portal (ground plan, handwritten); pump area 1,550 × 1,610 (ground plan, handwritten)
  kitchenX: 4640, alfrescoX1: 11900, alfrescoRidgeX: 7950, alfrescoDepth: 5160, bifoldX0: 5060, bifoldX1: 10830,   // ground floor plan: kitchen 4,640 from the garage wall, alfresco 7,260 wide, ridge 3,950 from its far end, 5,160 deep to the 7-leaf 5,770 bifold doors (420 in from the kitchen corner)
  claddingT: 25, rightBedW: 1000, bedCornerR: 800,
  bowlH: 450, doorRecess: 300, hardstandRear: 20000,
  // saunaDiagDx (1,599, from the 2,600 pool-corner-to-sauna-corner note) retired in PART 12: the boundary is now measured.
};

// Dad's backyard record, 11 Dec 2026 (DECIDED section). Measured or decided, not placeholders.
export const RECORD = {
  poolDeep: 3365,          // deep inner edge from the outward alfresco tile edge
  poolLength: 10976,       // latest internal radius-to-radius length (earlier 10,959)
  poolToBoundary: 4180,    // boundary offsets 4,170 front, 4,180 middle, 4,185 rear; the model draws the boundary straight at the middle one
  shallowPastGranny: 1482, // shallow end past the back of the granny flat
  pumpSlabTop: 150,        // pump slab level with the alfresco floor
  screenCap: 2820,         // screen boards + fascia top, level with the brick cap, above the pump slab
  fascia: 15,
};

export function derive(o) {
  const P = PLACEHOLDER;
  const R = RECORD;
  const pool = { x0: 5620, x1: 5620 + 4430, y0: R.poolDeep, y1: R.poolDeep + R.poolLength, deep: -2000, shallow: -1000 };   // PART 12: 3,365 to 14,341 (was 3,360 to 14,336)
  const fenceX = pool.x0 - o.fence;          // main glass run
  const fenceX0 = fenceX + 900;              // run that leaves the house, before the 900 dogleg
  const fenceTurnY = HW + 1800;
  const grass = { x0: 800, x1: 3800, y0: 3189 + HW, y1: 12729 + HW };
  const wf = { x: 2300, y: 7959 + HW, d: o.surround, bowl: o.bowl };
  const endGap = (9540 - 10 * 406 - 10 * 300 - o.surround) / 2;
  const steppers = [];
  for (let i = 0; i < 5; i++) steppers.push(grass.y0 + endGap + i * 706);
  const afterCircle = grass.y0 + endGap + 5 * 706 + o.surround + 300;
  for (let i = 0; i < 5; i++) steppers.push(afterCircle + i * 706);
  const keyY0 = wf.y - 485, keyY1 = wf.y + 485;
  const grannyRear = pool.y1 - R.shallowPastGranny;      // PART 12: 12,859 from the tile edge, 12,839 from the house wall (laser was 12,782; see q-grannyrear)
  const deckProj = o.fence - 250;
  const deckEdgeY = pool.y1 + 3200;                       // rear deck edge, 17,541 (4,682 past the granny flat)
  const saunaLen = o.sauna === 'adv' ? 2300 : 2280;
  const saunaBody = o.sauna === 'adv' ? 2300 : 2240;
  const saunaTop = o.sauna === 'adv' ? 2060 : 2035;       // above the deck
  const saunaW = 1960;                                    // planning footprint width (advertised)
  const boundaryX = pool.x1 + R.poolToBoundary;           // PART 12: measured (was 4,459, a placeholder)
  const sx1 = boundaryX - 900, sx0 = sx1 - saunaW;        // sauna 900 from the old boundary fence (brief 19.6)
  const fingerY = deckEdgeY + o.innerBed;
  const saunaCY = fingerY;                                // PART 12: half inside the finger fence (was centred on the deck edge)
  const adv = { y0: saunaCY - 1150, y1: saunaCY + 1150 };
  const sauna = { x0: sx0, x1: sx1, y0: saunaCY - saunaLen / 2, y1: saunaCY + saunaLen / 2,
    cx: (sx0 + sx1) / 2, cy: saunaCY, len: saunaLen, body: saunaBody, top: saunaTop, r: 950 };
  const deckR = sx1;                                      // sauna is right-justified on the deck
  const screenX = boundaryX - 230;
  const leftX = boundaryX - 26720;
  const lawnY = fingerY + 1000;
  const pavingEndY = grannyRear + o.paving;
  const capZ = R.pumpSlabTop + R.screenCap;               // 2,970 above the pool beam
  const screen = o.boards === 2715 ? { z0: capZ - R.fascia - 2700, z1: capZ - R.fascia, fascia: R.fascia }   // boards 255 to 2,955 above the beam: 105 above the pump slab, as the record says
    : o.boards === 2700 ? { z0: 330, z1: 3030 } : { z0: 280, z1: 3280 };
  return { o, pool, fenceX, fenceX0, fenceTurnY, grass, wf, endGap, steppers, keyY0, keyY1, grannyRear,
    deckProj, deckEdgeY, sauna, adv, deckR, boundaryX, screenX, leftX, fingerY, lawnY, pavingEndY, screen,
    rearY: 33340, bedExtY: grannyRear + 4659, divideY: grannyRear + 3650,
    lid: { x0: pool.x0 - 285, x1: pool.x0 - 285 + 5010, y0: pool.y1 + 500, y1: pool.y1 + 776 } };
}

// ---------------------------------------------------------------------------
// The brief's section 33 schedule, row for row, and what the model does with each.
//   m    : measurement keys read back out of the built shapes (see measure() in model.js)
//   opt  : the option that must be switched on for this row
//   q    : question id that explains why the model differs or cannot draw it
//   nd   : not drawn, with the reason
// ---------------------------------------------------------------------------
export const REGISTER = [
  ['Backyard width', '26,720', 'Reported measurement', { m: ['site.width'] }],
  ['Alfresco to rear boundary', '33,340', 'Reported measurement', { m: ['site.length'] }],
  ['Bushland depth beyond rear boundary', 'Approx. 40,000', 'Reported estimate', { m: ['bush.depth'] }],
  ['House wall to granny flat rear', '12,782', 'Laser measurement', { nd: 'Replaced by your record (11 Dec 2026): the shallow end is 1,482 past the granny flat, which puts its back 12,839 from the house wall.', q: 'q-grannyrear' }],
  ['Garage wall to pool internal edge', '5,620', 'Reported measurement', { m: ['pool.fromGarage'] }],
  ['Garage wall height', '3,035', 'Foundation to fascia', { m: ['garage.height'] }],
  ['Alfresco roof height', 'Approx. 4,500', 'Reported estimate', { m: ['alfresco.height'] }],
  ['Pool internal length', '10,959', 'Reported measurement', { nd: 'Replaced by your record (11 Dec 2026): 10,976, which the model draws.' }],
  ['Pool internal width', '4,430', 'Reported measurement', { m: ['pool.width'] }],
  ['Pool deep-end depth', 'Approx. 2,000', 'Reported', { m: ['pool.deep'] }],
  ['Pool shallow-end depth', 'Approx. 1,000', 'Reported', { m: ['pool.shallow'] }],
  ['Earlier house-to-pool distance', '3,365', 'Earlier datum', { m: ['pool.deepFromAlfresco'], q: 'q-datum' }],
  ['Alfresco to deep pool edge', '3,360', 'Later datum', { nd: 'Replaced by your record (11 Dec 2026): 3,365 from the outward edge of the alfresco tile, which the model draws.' }],
  ['Alfresco to shallow pool edge', '14,336', 'Later datum', { nd: 'Replaced: your record\'s 3,365 plus 10,976 puts the shallow end at 14,341, which the model draws.' }],
  ['Pool length discrepancy', '17', 'Derived', { m: ['pool.lengthDiscrepancy'] }],
  ['Deck above pool beam', '150', 'Design intention', { m: ['deck.aboveBeam'] }],
  ['Soil below pool beam', '150', 'Provisional', { m: ['deck.soilBelowBeam'] }],
  ['Overall deck construction depth', '300', 'Derived', { m: ['deck.depth'] }],
  ['Rear deck depth', '3,200', 'Design intention', { m: ['deck.rearDepth'] }],
  ['Original rear deck coordinate', '17,536', 'From alfresco', { nd: 'Moved 5 with the pool. The rear deck is still 3,200 past the shallow end, so its edge is now 17,541.' }],
  ['Earlier deck area', 'Approx. 67 m²', 'Not final', { nd: 'Replaced: the measured pool-to-boundary distance (4,180, your record of 11 Dec 2026) now sets the deck width.' }],
  ['Blanket-box lid width', '5,010', 'Reported', { m: ['lid.width'] }],
  ['Blanket-box lid depth', '276', 'Reported', { m: ['lid.depth'] }],
  ['Blanket-box lid setback', 'Approx. 500', 'Reported', { m: ['lid.setback'] }],
  ['Lid projection beyond pool', '285', 'Reported', { m: ['lid.projection'] }],
  ['Deck projection beyond pool', '720', 'Provisional', { m: ['deck.projection'] }],
  ['Deck-to-glass clearance', '250', 'Provisional', { m: ['deck.toGlass'] }],
  ['Timber beyond lid', '435', 'Derived', { m: ['lid.timberBeyond'] }],
  ['Minimum cleaning clearance discussed', '200', 'Earlier intention', { nd: 'Replaced by the 250 clearance, which is what the model draws.' }],
  ['Travertine thickness', '30', 'Selected', { m: ['trav.thickness'] }],
  ['Glass fence offset', '970', 'Latest provisional', { m: ['fence.offset'] }],
  ['External paved path', '850', 'Latest provisional', { m: ['path.external'] }],
  ['Earlier glass fence offset', '1,100', 'Earlier alternative', { m: ['fence.offset'], opt: { fence: 1100 } }],
  ['Earlier external path', '720', 'Earlier alternative', { m: ['path.external'], opt: { fence: 1100 } }],
  ['Combined paved corridor', '1,820', 'Derived', { m: ['path.combined'] }],
  ['Initial fence run', 'Approx. 1,800', 'Provisional', { m: ['fence.initialRun'] }],
  ['Fence dogleg', 'Approx. 900', 'Provisional', { m: ['fence.dogleg'], q: 'q-dogleg' }],
  ['Garage planting bed', '800', 'Working dimension', { m: ['bed.garageWidth'] }],
  ['Grass panel width', '3,000', 'Working dimension', { m: ['grass.width'] }],
  ['Grass panel length', '9,540', 'Working dimension', { m: ['grass.length'] }],
  ['Water feature axis', '2,300', 'From garage', { m: ['wf.axis'] }],
  ['Water feature longitudinal centre', '4,770', 'From either grass end', { m: ['wf.fromGrassStart'] }],
  ['Shower recess width', '970', 'Reported', { m: ['shower.width'] }],
  ['Shower-to-granny-flat distance', '4,285', 'Reference points to verify', { m: ['shower.toGrassEnd'], q: 'q-grannyrear' }],
  ['Water feature house-wall coordinate', '7,959', 'Derived', { m: ['wf.fromHouseWall'] }],
  ['Grass panel start coordinate', '3,189', 'Derived', { m: ['grass.startFromHouseWall'] }],
  ['Grass panel finish coordinate', '12,729', 'Derived', { m: ['grass.endFromHouseWall'] }],
  ['Current circular surround diameter', '1,668', 'Latest working', { m: ['wf.surround'] }],
  ['Earlier circular surround diameter', '1,880', 'Superseded working option', { m: ['wf.surround'], opt: { surround: 1880 } }],
  ['Water bowl diameter', '900–1,200', 'Provisional', { m: ['wf.bowl'] }],
  ['Stepper width', '1,220', 'Nominal', { m: ['stepper.width'] }],
  ['Stepper depth', '406', 'Nominal', { m: ['stepper.depth'] }],
  ['Stepper quantity', '10', 'Five each side', { m: ['stepper.count'] }],
  ['Intermediate grass gaps', '300', 'Working', { m: ['stepper.gap'] }],
  ['End grass gaps', '406', 'Working', { m: ['stepper.endGap'] }],
  ['Inner rear garden bed', '300–400', 'Working', { m: ['bed.inner'] }],
  ['Outer rear garden bed', '1,000', 'Working', { m: ['bed.outer'] }],
  ['Combined rear garden bed', '1,300–1,400', 'Derived', { m: ['bed.combined'] }],
  ['Rear finger fence coordinate', '17,836–17,936', 'From alfresco', { m: ['finger.y'] }],
  ['Rear lawn coordinate', '18,836–18,936', 'From alfresco', { m: ['lawn.y'] }],
  ['Granny flat rear to rear deck', '4,783', 'Reported measurement', { nd: 'Replaced by your record (11 Dec 2026): 4,682, which the model draws.' }],
  ['Rear paving extension', 'Approx. 6,100', 'Provisional', { m: ['paving.extension'], opt: { paving: 6100 } }],
  ['Other rear paving estimates', '6,034–6,350', 'Unreconciled', { m: ['paving.extension'], opt: { paving: 6309 } }],
  ['Screening bed extension', '4,659', 'Reported measurement', { m: ['screenbed.extension'] }],
  ['Privacy fence setback', '1,000', 'Provisional', { m: ['privacy.setback'] }],
  ['Combined screening bed depth', '1,800', 'Derived', { m: ['screenbed.depth'] }],
  ['Window surround clearance', 'Approx. 350', 'Derived', { q: 'q-buildings', nd: 'The granny flat window is not drawn: the brief gives no position for it.' }],
  ['Private garden access', '1,100 × 1,100', 'Provisional', { m: ['access.w', 'access.d'], q: 'q-access' }],
  ['Private garden dividing line', '3,650', 'Site mock-up', { m: ['divide.fromGranny'] }],
  ['Private window planting bed', '600', 'Suggestion only', { nd: 'A suggestion that was not approved, so it is not drawn.' }],
  ['Mower access width', '900–1,000', 'Suggestion only', { nd: 'A suggestion with no route, material or approval yet, so it is not drawn.' }],
  ['Sauna advertised width', '1,960', 'Product information', { m: ['sauna.footprintW'] }],
  ['Sauna advertised depth', '2,300', 'Product information', { m: ['sauna.length'] }],
  ['Sauna advertised height', '2,060', 'Product information', { m: ['sauna.height'] }],
  ['Sauna weight', '440 kg', 'Product information', { nd: 'A weight, not a size.' }],
  ['Sauna technical width', '1,900', 'Technical drawing', { m: ['sauna.barrelDia'] }],
  ['Sauna technical depth', '2,280', 'Technical drawing', { m: ['sauna.length'], opt: { sauna: 'tech' } }],
  ['Sauna technical height', '2,035', 'Technical drawing', { m: ['sauna.height'], opt: { sauna: 'tech' }, q: 'q-sauna' }],
  ['Sauna internal diameter', '1,850', 'Technical drawing', { nd: 'The inside of the barrel is not modelled.' }],
  ['Sauna body length', '2,240', 'Technical drawing', { m: ['sauna.bodyLength'], opt: { sauna: 'tech' } }],
  ['Cradle width', '1,661', 'Technical drawing', { m: ['cradle.width'] }],
  ['Cradle thickness', '45', 'Technical drawing', { m: ['cradle.thickness'] }],
  ['Cradle clear spacing', '922.5', 'Technical drawing', { m: ['cradle.clear'] }],
  ['Cradle centre spacing', '967.5', 'Technical drawing', { m: ['cradle.centres'] }],
  ['Cradle outer height', 'Approx. 360', 'Technical drawing', { m: ['cradle.height'] }],
  ['Barrel underside clearance', 'Approx. 160', 'Technical drawing', { m: ['sauna.underside'] }],
  ['Sauna boundary setback', '900', 'Regulatory verification required', { m: ['sauna.toBoundary'] }],
  ['New screen setback', '230', 'Provisional', { m: ['screen.setback'] }],
  ['Sauna-to-screen clearance', '670', 'Derived', { m: ['sauna.toScreen'] }],
  ['Pool corner to sauna corner', 'Approx. 2,600', 'Reference points to verify', { nd: 'Replaced by the measured pool-to-boundary distance (4,170 to 4,185, your record of 11 Dec 2026). The model\'s pool corner to sauna corner now comes out at about 2,695.' }],
  ['Sauna deck extension', 'Approx. 1,150', 'Provisional', { nd: 'The sauna now sits half inside the finger fence (your record, 11 Dec 2026), 300 further back, so the deck runs 1,450 past its edge under the sauna.' }],
  ['Additional deck area', 'Approx. 2.25 m²', 'Derived', { nd: 'Follows the sauna deck extension above: now about 2.84 m².' }],
  ['Garden curve control point', 'Approx. 1,800', 'Not a radius', { m: ['curve.control'], q: 'q-curves' }],
  ['Garden clearance near sauna', 'Approx. 300', 'Working intention', { m: ['curve.saunaClearance'] }],
  ['Sauna heater', '6 kW', 'Product information', { nd: 'Electrical rating, not a size.' }],
  ['Sauna supply', '32 A', 'Product information', { nd: 'Electrical rating, not a size.' }],
  ['Sauna cable', '6 mm²', 'Proposed', { nd: 'Cable size. Underground routes are not drawn.' }],
  ['Sauna lighting', '25 W', 'Product information', { nd: 'Electrical rating, not a size.' }],
  ['Screen overall height', 'Approx. 3,000', 'Approval required', { m: ['screen.height'], opt: { boards: 2700 } }],
  ['Screen board length', '2,700', 'Proposed', { m: ['screen.boardLength'] }],
  ['Original board supply length', '5,400', 'Proposed', { nd: 'The length boards are bought in. Each is cut into two 2,700 boards, which is what the model draws.' }],
  ['Screen lower clearance', 'Approx. 250–300', 'Configuration to verify', { m: ['screen.clearance'], opt: { boards: 2700 } }],
  ['Earlier screen termination', '17,248', 'Earlier plan', { m: ['screen.end'], opt: { screenEnd: 17248 } }],
  ['Later screen termination', 'Approx. 20,240', 'Later measurement', { m: ['screen.end'], opt: { screenEnd: 20240 } }],
  ['Longest screen structural run', 'Approx. 16,000', 'Reported', { nd: 'An earlier figure. Your record (11 Dec 2026) gives one run of about 20,209 from the alfresco wall, which the model draws.' }],
  ['Proposed screen posts', '100 × 100 SHS', 'Engineering required', { m: ['screen.postW', 'screen.postD'] }],
  ['Proposed screen battens', '50 × 25 RHS', 'Engineering required', { m: ['screen.battenH', 'screen.battenD'] }],
  ['Batten spacing', 'Approx. 500', 'Provisional', { m: ['screen.battenSpacing'] }],
  ['Post spacing alternatives', '1,200 or 2,400', 'Undecided', { m: ['screen.postSpacing@posts=1200', 'screen.postSpacing'] }],
  ['Existing fence lean', 'Up to 66', 'Over 1,800 height', { nd: 'The existing fence is drawn upright at 1,800 high. The lean is not drawn.' }],
  ['Existing fence footing excavation', 'Approx. 650', 'Reported', { nd: 'Below ground. Footings are not drawn.' }],
  ['Soakwell array', '5 × 4', 'Existing installation', { q: 'q-services', nd: 'Underground, and the brief gives no position for it.' }],
  ['Aggregate beneath soakwells', '100', 'Reported', { nd: 'Underground. Not drawn.' }],
  ['Side aggregate', '75–100', 'Reported', { nd: 'Underground. Not drawn.' }],
  ['Aggregate nominal size', '20', 'Blue metal', { nd: 'A stone grade, not a layout size.' }],
  ['Plastic beyond interface', 'Approx. 200', 'Reported', { nd: 'Underground. Not drawn.' }],
  ['Heat pump output', '33 kW', 'Product information', { nd: 'A rating, not a size.' }],
  ['Heat pump weight', 'Approx. 154 kg', 'Product information', { nd: 'A weight, not a size.' }],
  ['Heat pump depth', '514', 'Product information', { q: 'q-services', nd: 'The heat pump is not drawn: no platform design yet. The shed is drawn at the plan\'s pump area.' }],
  ['Shed slab thickness', '100', 'Reported', { m: ['shed.slab'] }],
  ['Shed slab reinforcement', 'SL72', 'Reported', { nd: 'A steel mesh grade, not a size.' }],
  ['Shed roof high side', 'Approx. 1,500', 'Reported', { m: ['shed.roofHigh'] }],
  ['Shed roof low side', 'Approx. 1,200', 'Reported', { m: ['shed.roofLow'] }],
  ['Proposed heat pump posts', '100 × 100 SHS', 'Engineering required', { nd: 'Part of the heat pump platform, which is not designed yet, so it is not drawn.' }],
  ['Proposed post wall clearance', 'Approx. 15', 'Preliminary', { nd: 'Part of the heat pump platform, which is not designed yet, so it is not drawn.' }],
  ['Earlier heat pump wall separation', 'Approx. 100', 'Preliminary', { nd: 'Part of the heat pump platform, which is not designed yet, so it is not drawn.' }],
].map(([item, brief, qual, x]) => ({ item, brief, qual, ...x }));

// Numbers the model had to choose because the brief has none. All flagged as placeholders.
export const MODEL_ONLY = [
  ['Long-side deck width (pool edge to deck edge)', '3,280', 'From your record', '4,180 pool edge to boundary (your record, 11 Dec 2026), less the 900 sauna setback. Was 3,559, a placeholder.'],
  ['Pool edge to right-hand boundary fence', '4,180', 'From your record', 'Measured 4,170 at the house end, 4,180 in the middle and 4,185 at the rear (your record, 11 Dec 2026). The model draws the fence straight at 4,180. Was 4,459, a placeholder.'],
  ['Pool position from the alfresco', '3,365 to 14,341', 'From your record', 'Deep end 3,365 from the outward edge of the alfresco tile, 10,976 long inside (your record, 11 Dec 2026). Was 3,360 to 14,336.'],
  ['Back of the granny flat from the house wall', '12,839', 'From your record', 'Your record puts the shallow end 1,482 past the granny flat. The laser reading was 12,782. See the granny flat question.'],
  ['Sauna position', 'Centred on the finger fence', 'From your record', 'Half inside the finger fence (your record, 11 Dec 2026). Was centred on the rear deck edge.'],
  ['Glass fence height', '1,200', 'Placeholder', 'The brief gives no height. 1,200 is the usual minimum for a pool barrier.'],
  ['Finger fence height', '1,200', 'Placeholder', 'The brief gives no height.'],
  ['Finger width and gap', '50 and 90', 'Placeholder', 'The brief gives no profile or spacing. Gaps are kept under 100.'],
  ['Finger gap to the sauna barrel', '50', 'Placeholder', 'The brief says less than 100.'],
  ['Pool corner radius', '300', 'Placeholder', 'The brief says the corners are rounded but gives no radius.'],
  ['Water level below pool beam', '100', 'Placeholder', 'Not in the brief.'],
  ['Travertine top above pool beam', '30', 'Derived', '30 stone laid on the beam. Bedding thickness is not in the brief.'],
  ['Lawn, turf and garden beds', 'Level with the travertine', 'Placeholder', 'Finished levels are unresolved (brief 34.2).'],
  ['Garage and granny flat depth', '7,070', 'From the plan', 'Not in the brief. 7,070 overall across the office end on the ground floor plan.'],
  ['House and alfresco depth', '25,200', 'Placeholder', 'Not in the brief. Scaled from an aerial picture, not measured on site.'],
  ['Kitchen width to the alfresco', '4,640', 'From the plan', 'Garage wall to the corner where the alfresco starts.'],
  ['Alfresco width and depth', '7,260 × 5,160', 'From the plan', 'Open at the yard end. The 7-leaf bifold doors (5,770 wide) are at the back.'],
  ['House height', '4,500', 'Placeholder', 'Only the alfresco roof height is given, so the whole block stops there.'],
  ['Balcony', '4,640 wide, 1,400 past the kitchen wall', 'From the plan', 'Upper floor plan. Roof over it. Sliding doors about 3,600 behind the kitchen wall are hand-marked, so they are a picture reading (±150).'],
  ['Kitchen window', '1,215 to 4,390 from the garage wall', 'From the plan', 'Written 3,175 wide on the ground floor plan, ending at the corner post.'],
  ['Alfresco roof edge', '1,200 past the tile edge', 'From the plan', 'Handwritten on the ground floor plan.'],
  ['Pool equipment shed', '1,550 × 1,610, against the alfresco wall', 'From the plan', 'Hand-marked "pump area" on the ground floor plan. Heights from the brief.'],
  ['Shower recess depth', '240', 'From the plan', 'Not in the brief. 240 on the ground floor plan.'],
  ['Screen start', 'At the alfresco wall', 'From your record', 'Starts where the alfresco wall meets the boundary fence (your record, 11 Dec 2026).'],
  ['Screen fascia', '15 on top of the boards', 'From your record', 'Top level with the brick cap, 2,820 above the pump slab. Boards start 105 above the pump slab.'],
  ['Pump slab top', 'Level with the alfresco floor', 'From your record', 'Your record, 11 Dec 2026. Was drawn on the ground.'],
  ['Cladding thickness', '25', 'Placeholder', 'Not in the brief.'],
  ['Right-hand garden bed width past the sauna', '1,000', 'Placeholder', 'The brief says the width is undecided.'],
  ['Screening bed corner curve', '800 radius', 'Placeholder', 'The brief says the curve has no set radius.'],
  ['Privacy fence height', '1,800', 'Placeholder', 'Not in the brief.'],
  ['Water bowl height', '450', 'Placeholder', 'Not in the brief.'],
  ['Existing boundary fence height', '1,800', 'Reported', 'From the fence-lean note (brief 24).'],
  ['Neighbouring raised fence', '3,000', 'Reported estimate', 'Brief section 4.'],
].map(([item, value, status, note]) => ({ item, value, status, note }));

// ---------------------------------------------------------------------------
// Questions for Dad. Plain words. Both numbers where two disagree.
// ---------------------------------------------------------------------------
export const ALL_QUESTIONS = [
  { id: 'q-deckwidth', t: 'How far is it from the pool edge to the right-hand boundary fence?',
    d: 'The brief does not say how wide the long-side deck is. The model uses 3,559 from the pool edge to the deck edge, then 900 to the old fence (4,459 in all). That comes from your note of about 2,600 between a pool corner and a sauna corner, read as a diagonal. The older 67 m² deck area gives almost the same answer (3,564). One tape measurement from the pool\'s inside edge to the old boundary fence settles it. This also sets where the 26,720 yard width sits. Your house plan adds up to 14,225 from the garage wall; the model uses 14,509.' },
  { id: 'q-poollength', t: 'Is the pool 10,959 or 10,976 long inside?',
    d: 'The shell length is reported as 10,959. The two alfresco measurements (3,360 to the deep end, 14,336 to the shallow end) are 10,976 apart. That is 17 different. The model draws the pool from 3,360 to 14,336, because the rear deck numbers are measured from 14,336.' },
  { id: 'q-datum', t: 'Which way does the house wall sit from the alfresco tile edge, and by how much?',
    d: 'The brief and your record both say about 20 at the garage end and about 100 at the other end, and that the direction needs checking. The model adds 20 to every measurement taken from the house wall. Your record now measures the pool from the outward edge of the alfresco tile (3,365 to the deep end), and the model uses that.' },
  { id: 'q-reardeck', t: 'Is the rear deck edge 4,783 or 4,734 past the granny flat?',
    d: 'You measured 4,783 from the rear of the granny flat to the rear deck line. The pool numbers put the deck edge at 17,536, which is 4,734 past the granny flat. That is 49 different (the brief notes this). The model uses 17,536.' },
  { id: 'q-paving', t: 'Where does the rear paving stop: 6,034, 6,083, 6,100, 6,309 or 6,350 past the granny flat?',
    d: 'All five are in the brief. The model uses 6,100 (the current nominal). At 6,100 the paving ends 66 past the lawn line behind the pool. At 6,034 the two line up. You can flip between all five under Options.' },
  { id: 'q-grannyrear', t: 'Where exactly is the back of the granny flat?',
    d: 'Your record puts the pool\'s shallow end 1,482 past the back of the granny flat, and the rear deck 4,682 past it. The model now uses those, so the back of the granny flat is 12,839 from the house wall. The older laser reading was 12,782, which is 57 less. The grass panel still ends 12,729 from the house wall, so it now stops 110 short of that corner. Which is right?' },
  { id: 'q-sauna', t: 'Which sauna size is right: advertised or the technical drawing?',
    d: 'Advertised: 1,960 wide, 2,060 high, 2,300 deep. Technical drawing: 1,900 wide, 2,035 high, 2,280 long. The model uses the advertised size for space and draws the barrel at 1,900 across. One more clash inside the drawing itself: 160 under the barrel plus a 1,900 barrel is 2,060 high, not 2,035. Your record also leaves open whether the deck corner is cut back for it or the garden bed line moves. Flip between the two sizes under Options.' },
  { id: 'q-saunaline', t: 'Is the sauna half past the deck edge, or half past the finger fence?',
    d: 'The brief says both. The deck edge is at 17,536. The finger fence is 300 to 400 further back. The model centres the sauna on the deck edge (the later statement), so 1,150 of it sits on the deck extension.' },
  { id: 'q-screenend', t: 'Where does the boundary screen start and stop?',
    d: 'Two end points are in the brief: 17,248 and about 20,240 from the house. The latest decision is one fence panel past the brown extension, which has no number. The model uses 20,240 from the alfresco edge and starts the screen at the alfresco. That makes it 20,240 long, but the brief also says the longest run is about 16,000. Which is right, and which wall is "from the house"?' },
  { id: 'q-screenboards', t: 'Screen boards: 2,700 long starting 300 up, or 3,000 long starting 250 up?',
    d: 'Both are in the brief. The model uses 2,700 from 300 (the current planning intention), which tops out at 3,000. The other choice tops out at 3,250. Flip under Options.' },
  { id: 'q-compass', t: 'Which way does the yard face?',
    d: 'The brief says the garage is on the western side, the pool runs about southeast, and the fence runs about north-northwest. It also says a 3:30pm photo in December shows sun on the garage wall. A wall on the west side of the yard faces east and would be in shade at 3:30pm, so these cannot all be right. Sun and shade stays locked until you set the compass yourself under Tools. Stand at the alfresco, look at the rear fence, and read the compass on your phone.' },
  { id: 'q-dogleg', t: 'Is the fence dogleg a square step or an angled one?',
    d: 'The brief says the fence runs about 1,800 out from the house, then doglegs about 900 to the left. The model draws a square step. How far is the fence\'s house end from the garage wall? The model puts it at 5,550.' },
  { id: 'q-fenceheight', t: 'How high are the glass fence and the finger fence?',
    d: 'The brief gives no heights, panel sizes, finger size or spacing. The model draws both 1,200 high, glass as one sheet with no posts, and fingers 50 wide with 90 gaps.' },
  { id: 'q-gates', t: 'Where are the gates?',
    d: 'The brief says gates go at the ends of the glass fence but gives no positions, so no gates are drawn.' },
  { id: 'q-poolshape', t: 'What is the pool\'s corner radius, and how far below the beam does the water sit?',
    d: 'The brief says the corners are rounded but gives no radius. The model uses 300, and puts the water 100 below the beam. Both are placeholders.' },
  { id: 'q-levels', t: 'What are the finished levels?',
    d: 'The only level relationship in the brief is deck = pool beam + 150 = alfresco floor. The model puts the travertine 30 above the beam (the stone laid on the beam), which leaves a 120 step up to the deck. Lawn, turf and garden beds are drawn level with the travertine. Your record says the 800 bed along the garage and granny flat sits about 150 above the main floor. Is that 150 above the paving, or above the house floor? The model has not raised it yet.' },
  { id: 'q-deckstart', t: 'Where does the long-side deck start at the house end?',
    d: 'The model starts it level with the deep end of the pool (3,360 from the alfresco), with travertine between there and the alfresco. That matches the old 67m² deck area. The brief does not say.' },
  { id: 'q-buildings', t: 'Which house sizes are still missing?',
    d: 'The ground floor plan now gives the garage and granny flat width (7,070), the shower recess (970 wide, 240 deep), the kitchen width (4,640), the alfresco (7,260 wide, 5,160 deep, open at the yard end) and the granny flat windows. The upper floor plan now gives the balcony (4,640 wide, 1,400 past the kitchen wall, roof over it). Still drawn from your photos, by eye: heights, roof pitches, the street side, and the house depth. Neither plan shows a door in the kitchen wall; the model keeps the one in your photos. The ground floor plan marks a new door opening in the garage wall instead, about 4.5 to 5 m from the kitchen wall. Which door do you use to get from the house to the pool? It also calls the garage two-storey, which does not match a 3,035 wall. The kitchen view stands on the water feature line (2,300 from the garage) because the window position is not given.' },
  { id: 'q-curves', t: 'What shape are the garden curves?',
    d: 'The brief gives two points near the sauna (300 clear of its rear-left corner, and a point about 1,800 past the deck edge) and says the other curves have no set radius. The model draws smooth curves through those points. The 1,800 point is placed on the sauna\'s centre line. The right-hand bed past the sauna is drawn 1,000 wide; the brief says that width is undecided. Your record adds that the lawn curve starts near the end of the 800 bed beside the granny flat and bends away from the paving, and the last star picket is about 1,650 from the lawn edge. What radius?' },
  { id: 'q-access', t: 'Where exactly is the 1,100 × 1,100 pad for the granny flat gate, and where is the hardstand?',
    d: 'Your record says the hardstand is hidden from the alfresco, holds the trailer, and has gates toward the street. Where it meets the paving is marked by the orange conduit, running alongside the long edge of the pool. A small square path joins the paving to the granny flat grass. No sizes yet. The model puts the pad just left of the privacy fence line and the hardstand as a grey block further left. This is a best reading, not a measured position.' },
  { id: 'q-services', t: 'Where are the pool equipment shed, heat pump and soakwells?',
    d: 'The ground floor plan marks a pump area of 1,550 × 1,610 beside the right-hand boundary, against the alfresco wall. The model draws the shed there, with its slab level with the alfresco floor (your record) and the brief\'s 1,500 and 1,200 roof heights. Is that where the shed is? The heat pump platform and the soakwells still have no position, so they are not drawn. Your record says the soakwell offsets are taken from their front-left corner: what are they?' },
  { id: 'q-housedoor', t: 'Which door do you use to go from the house out to the pool area?',
    d: 'Neither house plan shows a door in the kitchen wall. The model draws one next to the kitchen window, from the photos. The plan does show a new door in the garage wall, about 4.5 to 5 m from the kitchen.' },
  { id: 'q-glasscorner', t: 'Where exactly does the glass pool fence start at the house?',
    d: 'Your record says it starts 1,000 from the kitchen-wall reveal, runs about 1,800 toward the pool, steps about 900 to the left, and ends just left of the alfresco door hinges. The model starts it 5,550 from the garage wall, which is 910 past the kitchen corner (4,640). Which edge is the 1,000 measured from, and which door are the hinges on?' },
  { id: 'q-balcony', t: 'How deep is the covered balcony upstairs, from the sliding doors out to the glass rail?',
    d: 'The hand-marked doors on the upper floor plan put it at about 5,000 (3,600 inside plus the 1,400 overhang). The printed plan said 7,220, measured from the balustrade. The model uses 5,000.' },
  { id: 'q-opening', t: 'On the plan, is the 2.85m "door / window" the upstairs sliding doors, or the kitchen window downstairs?',
    d: 'The upper floor plan gives a 2,849 door / window starting 1,541 in. The ground floor plan gives the kitchen window as 3,175 wide (1,215 to 4,390). The model reads the 2,849 as the upstairs sliding doors.' },
  { id: 'q-skylights', t: 'Are there skylights in the alfresco roof, or only the three over the family room?',
    d: 'The plans show three skylights over the family room and none over the alfresco. The model draws none in the alfresco roof.' },
  { id: 'q-overhang', t: 'How far does the deck hang over the pool beam?',
    d: 'Your record says the deck overhangs the beam on the boundary side and the shallow end, and the travertine is fixed to the beam on the other two sides. No size is given. The model stops the deck at the pool\'s inside edge.' },
  { id: 'q-deckgap', t: 'How big is the gap between the deck edge and the glass fence?',
    d: 'Your record gives at least 200 for cleaning, about 285 measured, and a stretch to about 615 talked about for looks. Which is the final layout? The model runs the deck 720 past the pool\'s garage-side edge, 250 short of the glass.' },
  { id: 'q-fingerline', t: 'Is the garden bed between the rear deck and the finger fence 300 or 450 deep?',
    d: 'Your record gives the straight paving end as 6,132 past the granny flat: 3,200 rear deck, then a 450 bed, then the finger fence, then a 1,000 bed. It also says the deck-to-lawn distance is still 1,300 (300 + 1,000) and the finger fence line needs checking. The model keeps 300, so the paving runs 150 past the lawn line. Pick 450 under Options to see them line up. The sauna moves with the finger fence, because it sits half inside it.' },
  { id: 'q-screenreturn', t: 'What shape is the far end of the boundary screen?',
    d: 'Your record says the screen runs about 20,209 from where the alfresco wall meets the boundary fence, then returns 1,610 parallel to the shallow end, then doglegs back toward the house as on the pencil plan. The model draws the 20,209 straight run only. How long is each part of the return and the dogleg, and which way does each go? Also: is the 105 gap under the boards measured from the pump slab? The model reads it that way, which puts the top of the boards and fascia level with the brick cap.' },
  { id: 'q-steppers', t: 'What size are the steppers, and how wide is the stone circle?',
    d: 'Your record says option eight is preferred, the first strip of grass is the same size as a stepper, and the circle is sized to suit the spacing. Steppers of 610 × 305 are being looked at. The model still draws 10 steppers of 1,220 × 406 and a 1,668 circle (1,880 under Options).' },
  { id: 'q-bowl', t: 'How big is the water feature?',
    d: 'You used a 900 marker for it. The model draws a 900 bowl (1,200 under Options), 450 high. What is the real size and height?' },
  { id: 'q-pathborder', t: 'Does the pool path get a border strip, and how wide?',
    d: 'Your record says a straight strip running the length of the path is preferred over a broken French-pattern edge. No width is given, so the model draws no strip.' },
  { id: 'q-mower', t: 'How does the mower get onto the lawn?',
    d: 'Your record has two ways: a curved entry (the blue rope), or a separate concrete or paver strip through the bed because travertine may be soft. No width or curve size is given, so the model draws neither.' },
  { id: 'q-grannysplit', t: 'Between the granny flat garden and the rest of the yard: tall plants, a fence, or both?',
    d: 'The model draws a fence on the 3,650 line from the back of the granny flat. Your record says tall plants and/or a fence, about 1,350 of space outside the window for tall plants, and no fence square on to the window.' },
  { id: 'q-planting', t: 'Planting is shown as plain shapes only.',
    d: 'There is no approved planting schedule (brief 25.10). The model shows simple shapes at the heights discussed: slim columns to about 2,450 by the garage wall, 400 to 800 in the rear pool bed, 1,800 to 2,500 in the screening bed. Numbers and positions are not decided. Turn them off under Layers.' },
];

// Answered by Dad (from his weekly list). Add { id, date, answer } here when a question is answered and the model
// is changed to match; it then leaves the page by itself, so only open questions show. Also remove its q: from REGISTER rows.
export const ANSWERED = [
  { id: 'q-poollength', date: '2026-12-11', answer: '10,976 inside (your record). The model draws 10,976.' },
  { id: 'q-deckwidth', date: '2026-12-11', answer: 'Pool edge to boundary 4,170 at the house end, 4,180 in the middle, 4,185 at the rear (your record). The model uses 4,180, so the long-side deck is 3,280.' },
  { id: 'q-reardeck', date: '2026-12-11', answer: 'Rear deck edge 4,682 past the granny flat; shallow end 1,482 past it (your record).' },
  { id: 'q-paving', date: '2026-12-11', answer: 'Straight paving end 6,132 past the granny flat (your record).' },
  { id: 'q-saunaline', date: '2026-12-11', answer: 'Half inside the finger fence (your record). The model now centres the sauna on the finger fence.' },
  { id: 'q-screenend', date: '2026-12-11', answer: 'Starts where the alfresco wall meets the boundary fence and runs about 20,209 (your record). The return and dogleg at the far end are a new question.' },
  { id: 'q-screenboards', date: '2026-12-11', answer: '2,700 boards plus a 15 fascia, top level with the brick cap 2,820 above the pump slab, bottom 105 above it (your record).' },
];
export const QUESTIONS = ALL_QUESTIONS.filter((q) => !ANSWERED.some((a) => a.id === q.id));

export const CHATGPT_PROMPT = 'Make this photorealistic. Do not move, resize, add or remove anything. Keep every edge, proportion and position exactly as shown. Only add realistic materials, lighting, planting texture and sky.';

// The how-it-works cards (6 Dec 2026): Benjamin's own words, character for character, from show/walkthrough/words-approved.json. [title, text]. Do not reword.
export const CARDS = [["Hey Dad.", "Here's the backyard in 3D! You can move around it, measure stuff, and get images to take to ChatGPT for more faithful renderings. Tap Next for a quick walkthrough."], ["Everything to scale", "Every measurement came from your brief. Drag to spin, pinch to zoom, or tap a name along the bottom to jump to that view."], ["Stand anywhere", "Hit Menu, then Stand here, then tap a spot. You'll see everything from eye height. In Menu, More, Stand settings you can change the lens and your eye height."], ["Measure anything", "Tap anything to see its sizes. If you want to measure the gap between two things, go Menu, Tape measure, then tap the start and end points."], ["And get an actual, non-stupid picture from ChatGPT!", "Set the tool to White, then Menu, Save this view. Tap Copy ChatGPT prompt, then give ChatGPT the picture and the prompt. I think working from measurements has been the problem, and giving it a canvas to build on should fix your issue (hopefully)."], ["All the numbers", "Menu, Numbers has every size in the plan, plus the questions I still need you to answer so this thing is as up to date as it can be."], ["Let me know...", "If this doesn't help, or there's anything else you need it to do, let me know and I'll see if I can make it happen."]];

// Brief section 30.10 indicative colours.
export const PALETTE = { travertine: '#E8DFCD', ipe: '#956B48', render: '#C6BBA9', charcoal: '#424543',
  foliage: '#45603C', lawn: '#84965C', sauna: '#B38A5C', water: '#68A9C5' };

export const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('en-AU');
