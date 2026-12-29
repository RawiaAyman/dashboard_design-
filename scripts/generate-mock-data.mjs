/**
 * Writes fully synthetic datasets to src/data/mock.
 * Nothing here is derived from real records; names, codes and amounts come from a seeded generator.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/data/mock/', import.meta.url));
mkdirSync(OUT, { recursive: true });

let seed = 20260101;
const random = () => ((seed = (seed * 48271) % 2147483647) - 1) / 2147483646;
const int = (min, max) => Math.floor(random() * (max - min + 1)) + min;
const pick = (list) => list[int(0, list.length - 1)];
const round = (value, digits = 0) => Number(value.toFixed(digits));
const pad = (n, width = 2) => String(n).padStart(width, '0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const write = (name, data) => writeFileSync(`${OUT}${name}.json`, `${JSON.stringify(data)}\n`);

const BUYERS = ['Buyer A', 'Buyer B', 'Buyer C', 'Buyer D', 'Buyer E'];
const STAFF = ['User 01', 'User 02', 'User 03', 'User 04', 'User 05', 'User 06'];
const GROUPS = ['Hydraulics', 'Tires', 'Belts', 'Electrical', 'Pumps', 'Filters', 'Bearings', 'Seals'];
// Mixed Latin and Arabic names keep right-to-left rendering covered.
const VENDOR_NAMES = [
  'Demo Vendor Alpha', 'مورد تجريبي ألف', 'Demo Vendor Bravo', 'شركة المثال للتوريدات',
  'Demo Vendor Charlie', 'مؤسسة النموذج التجارية', 'Demo Vendor Delta',
];

/* ---------- PR status ---------- */
const columns = ['Status', 'PR Index', 'Short Text', 'Material Group Desc.', 'Requisition date', 'PO Index', 'Material', 'Created by', 'Requisitioner', 'Req. Tracking Number', 'Buyer', 'Quantity requested', 'GR Qty', 'GR Date', 'Unit Price', 'PO Date', 'Pending PRs - Lead-time', 'Pending PRs - Completed Buyer Requests'];
const date = (offset) => {
  const d = new Date(Date.UTC(2026, 11, 1 + offset));
  return `${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};
const prRows = Array.from({ length: 60 }, (_, i) => {
  const status = i % 2 === 0 ? 'Completed' : pick(['Completed', 'Pending PO', 'Partial PO', 'Pending PR']);
  const group = pick(GROUPS);
  const id = `${2000100 + i * 7}-10`;
  const requested = int(3, 60);
  const day = 15 - Math.floor(i / 6);
  const hasPo = status === 'Completed' || status === 'Partial PO';
  const received = status === 'Completed' ? requested : status === 'Partial PO' ? int(0, requested - 1) : null;
  const pending = status === 'Pending PO' || status === 'Pending PR';
  return [
    status, id, `${group} part, size ${int(1, 40)}`, group, date(day), hasPo ? `9${id}` : '',
    `MT-${int(20000, 20240)}`, pick(STAFF), pick(STAFF), random() < 0.85 ? `REF-${int(100, 180)}` : '',
    status === 'Pending PR' ? '' : pick(BUYERS), String(requested),
    received === null ? '' : String(received), received ? date(day + int(10, 45)) : '',
    hasPo ? String(int(2, 40) * 5) : '', hasPo ? date(day + int(3, 20)) : '',
    pending ? String(int(2, 45)) : '', pending ? String(int(0, 8)) : '',
  ];
});
write('prStatus', { columns, rows: prRows });

const history = () => Array.from({ length: 10 }, (_, i) => Math.round(2 + i * 0.8 + int(0, 4)));
write('prKpis', {
  summary: { requested: 1200, completed: 660, pendingPo: 210, partialPo: 126, pendingPr: 204 },
  history: { requested: history(), completed: history(), pendingPo: history(), partialPo: history(), pendingPr: history() },
});

/* ---------- Vendor & material ---------- */
const spendRows = (codePrefix, names) =>
  names
    .map((name, i) => {
      const totalValue = int(90, 900) * 1000 + int(0, 999);
      return { code: `${codePrefix}-${pad(i + 1, 4)}`, name, totalValue, poCount: int(1, 30), lines: int(10, 300), paidAboveMedian: i === 5 ? 0 : int(500, 90000) };
    })
    .sort((a, b) => b.totalValue - a.totalValue);

const materialPriceComparison = [
  'HYDRAULIC PUMP ASSEMBLY, SAMPLE', 'RETURN LINE FILTER ELEMENT, SAMPLE', 'ROLLER BEARING, SAMPLE',
  'HYDRAULIC VALVE BLOCK, SAMPLE', 'GEAR LUBRICANT DRUM, SAMPLE', 'HUB SEAL AND BEARING KIT, SAMPLE',
].map((description, i) => {
  const medianPrice = int(4, 200) * 10;
  const purchases = Array.from({ length: int(3, 4) }, (_, j) => ({
    poIndex: `9${300000 + i * 100 + j}-10`,
    vendorName: pick(VENDOR_NAMES),
    qty: int(8, 60),
    // cycle through lower / equal / higher than the median
    up: medianPrice + [1, -1, 0][(i + j) % 3] * int(1, 6) * 5,
    buyer: pick(BUYERS),
  }));
  return { material: `MT-${20000 + i * 11}`, description, qty: purchases.reduce((t, p) => t + p.qty, 0), medianPrice, lastUp: purchases[0].up, purchases };
});

const buyerVsVendors = BUYERS.map((buyerName) => {
  const names = [...VENDOR_NAMES].sort(() => random() - 0.5).slice(0, int(3, 5));
  const parts = names.map((vendorName) => ({ vendorName, totalLineItems: int(10, 60), value: int(100, 900) * 1000 }));
  const value = parts.reduce((t, p) => t + p.value, 0);
  const vendors = parts.sort((a, b) => b.value - a.value).map((p) => ({ ...p, contribution: round((p.value / value) * 100) }));
  return { buyerName, totalLineItems: vendors.reduce((t, v) => t + v.totalLineItems, 0), noOfVendors: vendors.length, value, vendors };
}).sort((a, b) => b.value - a.value);

write('vendorMaterial', {
  kpis: { vendors: 240, materials: 1350 },
  topVendors: spendRows('VN', VENDOR_NAMES),
  topMaterials: spendRows('MT', ['Sample Hydraulic Oil', 'Sample Tire 315/80', 'Sample Conveyor Belt', 'Sample Alternator', 'Sample Water Pump', 'Sample Air Filter', 'Sample Wheel Bearing']),
  materialPriceComparison,
  buyerVsVendors,
});

/* ---------- Production ---------- */
const PLANTS = ['Plant North', 'Plant South', 'Plant East', 'Plant West', 'Plant Central', 'Plant Harbor', 'Plant Delta', 'Plant Ridge', 'Plant Valley', 'Plant Coast'];
const CUSTOMERS = Array.from({ length: 24 }, (_, i) => [900001 + i, i % 2 ? `Sample Contractor ${pad(i + 1)}` : `عميل تجريبي ${i + 1}`]);
const materialNames = ['Cement OPC (sample)', 'Cement CEMIII (sample)', 'Cement SRC (sample)', 'Coarse aggregate 1 (sample)', 'Coarse aggregate 2 (sample)', 'Natural sand (sample)', 'Water (sample)', 'Admixture type 1 (sample)', 'Admixture type 2 (sample)', 'Ice (sample)'];
const MIXES = Array.from({ length: 40 }, (_, i) => {
  const strength = [15, 20, 25, 30, 35, 40, 45, 50][i % 8];
  const type = i % 9 === 8 ? 'SRC' : i % 5 === 4 ? 'CEMIII' : 'OPC';
  const standard = 200 + strength * 5 + int(0, 2) * 10;
  return { code: 8800000001 + i, name: `C${strength}-${standard}-${type}-DEMO${pad(i + 1)}`, strength, type, standard, concrete: i % 11 === 10 ? 'VAP' : 'NRM' };
});

const rows = [];
const materials = {};
let po = 700000000001;
for (const month of [7, 8, 9]) {
  for (let n = 0; n < 320; n++) {
    const plant = PLANTS[int(0, PLANTS.length - 1)];
    const plantIndex = PLANTS.indexOf(plant);
    const mix = pick(MIXES);
    const [customerCode, customerName] = pick(CUSTOMERS);
    const qty = random() < 0.06 ? round(int(2, 240) + 0.5, 1) : int(2, 240);
    const hasAdmixture = plantIndex !== 2 && random() > 0.04; // one plant records none
    const cementQty = Math.round(qty * (mix.standard + int(-5, 12)));
    const aggregateQty = qty * int(1050, 1150);
    const sandQty = qty * int(650, 780);
    const admixtureQty = hasAdmixture ? round(cementQty * (0.008 + plantIndex * 0.001 + random() * 0.006), 1) : 0;
    const cementitious = random() < 0.1 ? cementQty + qty * 30 : cementQty;
    const iceQty = plantIndex % 2 === 0 && random() < 0.4 ? qty * int(20, 40) : 0;
    const over = cementQty / qty - mix.standard;
    const noCustomer = random() < 0.02;
    rows.push([
      po, `2026-${pad(month)}-${pad(int(1, 30))}`, plant,
      noCustomer ? null : customerCode, noCustomer ? null : customerName, noCustomer ? null : `Demo Project ${pad(int(1, 30))}`,
      mix.code, mix.name, mix.strength, mix.standard, over / mix.standard, round(over * qty),
      qty, 0, mix.type, mix.concrete, cementQty, aggregateQty, sandQty, cementitious, admixtureQty, iceQty,
      cementQty / qty, aggregateQty / qty, sandQty / qty, (cementitious - cementQty) / qty,
      admixtureQty / qty, cementQty ? admixtureQty / cementQty : 0, iceQty / qty,
      admixtureQty * (20 + plantIndex * 0.7 + random() * 3),
    ]);
    const cementName = { OPC: 0, CEMIII: 1, SRC: 2 }[mix.type];
    materials[po] = [
      [cementName, cementQty], [3, aggregateQty / 2], [4, aggregateQty / 2], [5, sandQty], [6, qty * 170],
      ...(admixtureQty ? [[7, admixtureQty]] : []),
      ...(iceQty ? [[9, iceQty]] : []),
    ];
    po++;
  }
}
rows.sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2]) || a[0] - b[0]);
write('production', { rows, materialNames, materials });

/* ---------- Vendor grades, admixture totals, user ---------- */
const gradeMaterials = [{ id: 'cement', name: 'Cement' }, { id: 'aggregate', name: 'Aggregate' }, { id: 'sand', name: 'Sand' }];
const vendors = {};
const grades = {};
for (const { id, name } of gradeMaterials) {
  const assigned = { aggregate: ['A', 'A', 'B', 'B', 'C', null], cement: ['A', 'A', 'B', 'C'], sand: ['A', 'B', 'B', 'C', null] }[id];
  vendors[id] = assigned.map((_, i) => ({ id: `${id.slice(0, 2)}${i + 1}`, name: `Sample ${name} Supplier ${i + 1}`, qty: int(20, 190) * 100 }));
  grades[id] = Object.fromEntries(vendors[id].map((v, i) => [v.id, assigned[i]]));
}
write('vendorGrades', { materials: gradeMaterials, vendors, grades });
write('admixtureTotals', [
  { id: 'rcc', name: 'RCC', value: 5400000, qty: 120000 },
  { id: 'others', name: 'Others', value: 3975000, qty: 75000 },
]);
write('user', { firstName: 'Demo' });

console.log(`Mock data written to ${OUT}`);
