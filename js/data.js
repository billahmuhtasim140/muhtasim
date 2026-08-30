/* ==========================================================================
   MUHTASIM — data layer
   Products, site content and orders live in Supabase (shared across every
   device/browser). The shopping cart stays in localStorage per-browser
   until checkout, when it's submitted to Supabase as an order.
   ========================================================================== */

const DB_KEYS = {
  cart: 'muhtasim_cart'
};

function svgPlaceholder(label, seed){
  return "data:image/svg+xml;utf8," + encodeURIComponent(`
  <svg xmlns='http://www.w3.org/2000/svg' width='640' height='480'>
    <defs>
      <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
        <stop offset='0' stop-color='#101A2E'/>
        <stop offset='1' stop-color='#0C1424'/>
      </linearGradient>
    </defs>
    <rect width='640' height='480' fill='url(#g)'/>
    <g stroke='#0F6E66' stroke-width='1' opacity='.5'>
      <path d='M0 240 H640 M320 0 V480'/>
      <circle cx='320' cy='240' r='90' fill='none'/>
      <circle cx='320' cy='240' r='140' fill='none'/>
    </g>
    <text x='50%' y='52%' text-anchor='middle' fill='#FFB000' font-family='monospace' font-size='22' letter-spacing='2'>${label}</text>
  </svg>`);
}

const DEFAULT_PRODUCTS = [
  { id:'p1', sku:'MTX-A01', name:'Nova X1 Wireless Headphones', category:'Audio', price:8990, old_price:10990,
    image:'', badge:'HOT', stock:24, featured:true,
    description:'Over-ear wireless headphones tuned for late-night sessions — deep bass, active noise cancellation and a 40-hour battery so the music never has to stop.',
    specs:[['Driver','40mm Dynamic'],['Battery Life','40 hrs (ANC off)'],['Connectivity','Bluetooth 5.3, 3.5mm'],['Noise Cancelling','Active (ANC)'],['Weight','268g']] },
  { id:'p2', sku:'MTX-A02', name:'Pulse Mechanical Keyboard', category:'Peripherals', price:6490, old_price:0,
    image:'', badge:'NEW', stock:40, featured:true,
    description:'Hot-swappable mechanical keyboard with per-key RGB and a gasket-mount frame for a soft, quiet typing feel — built for both work and ranked matches.',
    specs:[['Switches','Hot-swap Mechanical'],['Layout','75%, Tenkeyless'],['Backlight','Per-key RGB'],['Connectivity','USB-C / 2.4GHz'],['Frame','Gasket-mount, Aluminum']] },
  { id:'p3', sku:'MTX-A03', name:'Vortex 27" Gaming Monitor', category:'Displays', price:24990, old_price:28990,
    image:'', badge:'', stock:12, featured:true,
    description:'A 27" QHD panel running at 165Hz with 1ms response time — sharp motion clarity for competitive play and rich color for everything else.',
    specs:[['Panel','27" IPS QHD'],['Refresh Rate','165Hz'],['Response Time','1ms GtG'],['Ports','HDMI 2.1 x2, DP 1.4'],['Sync','FreeSync Premium']] },
  { id:'p4', sku:'MTX-A04', name:'Aether Smartwatch', category:'Wearables', price:7290, old_price:0,
    image:'', badge:'NEW', stock:33, featured:true,
    description:'A round AMOLED smartwatch that tracks heart rate, sleep and workouts, and keeps going for up to 10 days between charges.',
    specs:[['Display','1.43" AMOLED'],['Battery','Up to 10 days'],['Water Resistance','5 ATM'],['Sensors','HR, SpO2, GPS'],['Compatibility','Android / iOS']] },
  { id:'p5', sku:'MTX-A05', name:'Titan Gaming Laptop', category:'Computers', price:99990, old_price:112990,
    image:'', badge:'HOT', stock:6, featured:true,
    description:'A 16" laptop built for heavy workloads and heavier frame rates, with a high-refresh display and a cooling system that keeps it quiet under load.',
    specs:[['Display','16" QHD 240Hz'],['Processor','8-core, up to 5.0GHz'],['Memory','32GB DDR5'],['Storage','1TB NVMe SSD'],['Graphics','12GB Discrete GPU']] },
  { id:'p6', sku:'MTX-A06', name:'Flux Wireless Mouse', category:'Peripherals', price:3290, old_price:0,
    image:'', badge:'', stock:58, featured:false,
    description:'A lightweight wireless mouse with a 26,000 DPI sensor and up to 70 hours of battery life, for people who notice the difference.',
    specs:[['Sensor','26,000 DPI Optical'],['Weight','58g'],['Battery Life','Up to 70 hrs'],['Connectivity','2.4GHz / Bluetooth'],['Buttons','6 Programmable']] },
  { id:'p7', sku:'MTX-A07', name:'Orbit Bluetooth Speaker', category:'Audio', price:4590, old_price:5290,
    image:'', badge:'', stock:21, featured:false,
    description:'A compact, IP67-rated speaker with 360° sound — take it from the desk to the beach without missing a beat.',
    specs:[['Output','20W RMS'],['Battery Life','18 hrs'],['Water Resistance','IP67'],['Connectivity','Bluetooth 5.2'],['Pairing','TWS Stereo']] },
  { id:'p8', sku:'MTX-A08', name:'Quantum SSD 2TB', category:'Storage', price:15990, old_price:0,
    image:'', badge:'NEW', stock:47, featured:false,
    description:'A pocket-sized external SSD reading up to 2000MB/s, so your files move as fast as you do.',
    specs:[['Capacity','2TB'],['Read Speed','Up to 2000 MB/s'],['Interface','USB-C 3.2'],['Body','Aluminum, Shock-resistant'],['Compatibility','Windows / macOS / Android']] },
  { id:'p9', sku:'MTX-A09', name:'Nexus Webcam 4K', category:'Peripherals', price:5990, old_price:0,
    image:'', badge:'', stock:29, featured:false,
    description:'4K webcam with auto low-light correction and a wide-angle lens, built for streams, calls and everything in between.',
    specs:[['Resolution','4K @ 30fps'],['Field of View','95°'],['Focus','Autofocus'],['Microphone','Dual, noise-reducing'],['Mount','Clip + tripod thread']] },
  { id:'p10', sku:'MTX-A10', name:'Spark Power Bank 20K', category:'Accessories', price:3790, old_price:4290,
    image:'', badge:'', stock:64, featured:false,
    description:'A 20,000mAh power bank with 65W fast charging — enough to take a laptop and a phone from empty to full on the same trip.',
    specs:[['Capacity','20,000 mAh'],['Output','65W PD Fast Charge'],['Ports','USB-C x2, USB-A x1'],['Weight','398g'],['Display','LED % Indicator']] }
];

const DEFAULT_CONTENT = {
  brand: 'MUHTASIM',
  tagline: 'TECH.',
  heroEyebrow: 'NEW ARRIVALS // BATCH 04',
  heroTitle: 'Hardware built for the next thing you build.',
  heroSubtitle: 'Muhtasim is a tech store for people who care about specs, not just style — audio, peripherals, wearables and computers, picked and priced fairly.',
  heroCtaText: 'Shop All Products',
  heroCtaLink: 'products.html',
  heroImage: '',
  heroStat1Num: '10K+', heroStat1Label: 'Units Shipped',
  heroStat2Num: '4.8/5', heroStat2Label: 'Avg. Rating',
  heroStat3Num: '24H', heroStat3Label: 'Dispatch Time',
  bannerTitle: 'Season Sale — up to 20% off select gear',
  bannerText: 'Limited stock on Titan laptops, Vortex monitors and Nova headphones. Prices update automatically at checkout.',
  bannerCtaText: 'View Deals',
  bannerImage: '',
  aboutTitle: 'We build the store we\u2019d want to shop at.',
  aboutBody: 'Muhtasim started as a small operation shipping a handful of keyboards and headphones out of Rajshahi. Today it\u2019s grown into a full catalog of audio, peripherals, wearables and computers — still picked personally, still tested before it\u2019s listed. No filler specs, no inflated \u201coriginal\u201d prices. Just hardware that\u2019s worth the price on the tag.',
  aboutBody2: 'Every product on this site is chosen for one reason: it does what it says. We read the datasheets, we run the numbers, and we only list what we\u2019d actually use ourselves.',
  contactEmail: 'hello@muhtasim.tech',
  contactPhone: '+880 1XXX-XXXXXX',
  contactAddress: 'Rajshahi, Bangladesh',
  footerAbout: 'A tech-first commerce store for audio, peripherals, wearables and computers — chosen carefully, shipped fast.'
};

/* ---------------------------------------------------------------- products */
async function getProducts(){
  const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false });
  if(error){ console.error('getProducts', error); return []; }
  return (data || []).map(normalizeProduct);
}
async function getProduct(id){
  const { data, error } = await sb.from('products').select('*').eq('id', id).maybeSingle();
  if(error){ console.error('getProduct', error); return null; }
  return data ? normalizeProduct(data) : null;
}
function normalizeProduct(p){
  return { ...p, oldPrice: p.old_price || 0 };
}
async function upsertProduct(product){
  const row = {
    id: product.id, sku: product.sku, name: product.name, category: product.category,
    badge: product.badge || '', price: product.price, old_price: product.oldPrice || 0,
    stock: product.stock, featured: !!product.featured, description: product.description,
    specs: product.specs || [], image: product.image || ''
  };
  const { error } = await sb.from('products').upsert(row);
  if(error) throw error;
}
async function deleteProduct(id){
  const { error } = await sb.from('products').delete().eq('id', id);
  if(error) throw error;
}
async function nextProductId(){
  const list = await getProducts();
  let n = list.length + 1;
  while(list.some(p => p.id === 'p' + n)) n++;
  return 'p' + n;
}
async function seedDefaultProducts(){
  const rows = DEFAULT_PRODUCTS.map(p => ({
    id:p.id, sku:p.sku, name:p.name, category:p.category, badge:p.badge || '',
    price:p.price, old_price:p.old_price || 0, stock:p.stock, featured:p.featured,
    description:p.description, specs:p.specs, image:p.image || ''
  }));
  const { error } = await sb.from('products').upsert(rows);
  if(error) throw error;
}
function productImage(p){ return p.image && p.image.length ? p.image : svgPlaceholder(p.sku, p.id); }

/* ---------------------------------------------------------------- site content */
async function getContent(){
  const { data, error } = await sb.from('site_content').select('content').eq('id', 1).maybeSingle();
  if(error || !data || !data.content || !Object.keys(data.content).length){
    return { ...DEFAULT_CONTENT };
  }
  return { ...DEFAULT_CONTENT, ...data.content };
}
async function saveContent(content){
  const { error } = await sb.from('site_content').upsert({ id: 1, content, updated_at: new Date().toISOString() });
  if(error) throw error;
}
async function seedDefaultContent(){
  await saveContent(DEFAULT_CONTENT);
}

/* ---------------------------------------------------------------- orders */
async function placeOrder(order){
  const { error, data } = await sb.from('orders').insert({
    customer_name: order.name,
    customer_email: order.email,
    customer_phone: order.phone || '',
    customer_address: order.address || '',
    items: order.items,
    subtotal: order.subtotal,
    shipping: order.shipping,
    total: order.total,
    status: 'pending'
  }).select().maybeSingle();
  if(error) throw error;
  return data;
}
async function getOrders(){
  const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  if(error){ console.error('getOrders', error); return []; }
  return data || [];
}
async function updateOrderStatus(id, status){
  const { error } = await sb.from('orders').update({ status }).eq('id', id);
  if(error) throw error;
}

/* ---------------------------------------------------------------- cart (local, per browser, until checkout) */
function loadJSON(key, fallback){
  try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch(e){ return fallback; }
}
function saveJSON(key, value){ localStorage.setItem(key, JSON.stringify(value)); }

function getCart(){ return loadJSON(DB_KEYS.cart, []); }
function saveCart(cart){ saveJSON(DB_KEYS.cart, cart); }
function cartCount(){ return getCart().reduce((sum, i) => sum + i.qty, 0); }
function addToCart(id, qty){
  qty = qty || 1;
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if(item) item.qty += qty; else cart.push({ id, qty });
  saveCart(cart);
  return cart;
}
function updateCartQty(id, qty){
  let cart = getCart();
  if(qty <= 0){ cart = cart.filter(i => i.id !== id); }
  else{ const item = cart.find(i => i.id === id); if(item) item.qty = qty; }
  saveCart(cart);
  return cart;
}
function removeFromCart(id){ saveCart(getCart().filter(i => i.id !== id)); }
function fmtPrice(n){ return '\u09F3' + Number(n).toLocaleString('en-US'); }
