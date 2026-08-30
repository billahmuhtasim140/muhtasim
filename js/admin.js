/* ==========================================================================
   MUHTASIM — admin panel logic
   Admin sign-in uses real Supabase Authentication (email + password).
   Products, site text and orders are read/written through Supabase, so
   changes here are visible to every device instantly.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', async () => {
  const session = await getAdminSession();
  if(session) await enterPanel();

  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPass').value;
    const btn = document.getElementById('loginSubmitBtn');
    btn.disabled = true;
    btn.textContent = 'Signing in…';
    document.getElementById('loginError').style.display = 'none';

    const { error } = await adminSignIn(email, password);
    btn.disabled = false;
    btn.textContent = 'Enter Panel';

    if(error){
      document.getElementById('loginError').textContent = error.message || 'Incorrect email or password.';
      document.getElementById('loginError').style.display = 'block';
      return;
    }
    await enterPanel();
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    await adminSignOut();
    location.reload();
  });

  document.getElementById('adminNav').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-panel]');
    if(btn) switchPanel(btn.dataset.panel);
  });
  document.querySelectorAll('[data-goto]').forEach(el => {
    el.addEventListener('click', () => switchPanel(el.dataset.goto));
  });

  setupProductPanel();
  setupOrdersPanel();
  setupContentPanel();
  setupBannerPanel();
  setupSettingsPanel();
});

async function enterPanel(){
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminShell').style.display = 'grid';
  await refreshDashboard();
  await refreshProductTable();
  await refreshOrderTable();
  await loadContentIntoForm();
  await loadBannerIntoForm();
}

function switchPanel(name){
  document.querySelectorAll('.admin-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + name));
  document.querySelectorAll('.admin-nav button').forEach(b => b.classList.toggle('active', b.dataset.panel === name));
  if(name === 'dashboard') refreshDashboard();
  if(name === 'orders') refreshOrderTable();
}

/* ---------------------------------------------------------------- dashboard */
async function refreshDashboard(){
  const products = await getProducts();
  document.getElementById('statTotal').textContent = products.length;
  document.getElementById('statCats').textContent = new Set(products.map(p => p.category)).size;
  document.getElementById('statLow').textContent = products.filter(p => p.stock < 10).length;
  document.getElementById('statCart').textContent = cartCount();
}
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('qaAddProduct').addEventListener('click', () => { switchPanel('products'); openProductModal(); });
});

/* ---------------------------------------------------------------- products */
function setupProductPanel(){
  document.getElementById('addProductBtn').addEventListener('click', () => openProductModal());
  document.getElementById('closeModalBtn').addEventListener('click', closeProductModal);
  document.getElementById('productModalOverlay').addEventListener('click', (e) => {
    if(e.target.id === 'productModalOverlay') closeProductModal();
  });
  document.getElementById('productForm').addEventListener('submit', handleProductSave);
  document.getElementById('deleteProductBtn').addEventListener('click', handleProductDelete);

  document.getElementById('productTableBody').addEventListener('click', async (e) => {
    const editBtn = e.target.closest('[data-edit]');
    const delBtn = e.target.closest('[data-del]');
    if(editBtn) openProductModal(await getProduct(editBtn.dataset.edit));
    if(delBtn){
      if(confirm('Delete this product? This cannot be undone.')){
        try{
          await deleteProduct(delBtn.dataset.del);
          await refreshProductTable();
          await refreshDashboard();
          showAdminToast('Product deleted');
        }catch(err){ showAdminToast('Error: ' + err.message); }
      }
    }
  });
}

async function refreshProductTable(){
  const tbody = document.getElementById('productTableBody');
  tbody.innerHTML = `<tr><td colspan="7">Loading…</td></tr>`;
  const products = await getProducts();
  tbody.innerHTML = products.length ? products.map(p => `
    <tr>
      <td><img src="${productImage(p)}" alt=""></td>
      <td>${p.name}</td>
      <td style="font-family:var(--font-mono);font-size:.76rem;">${p.sku}</td>
      <td>${p.category}</td>
      <td style="font-family:var(--font-mono);">${fmtPrice(p.price)}</td>
      <td class="${p.stock < 10 ? 'low-stock' : ''}">${p.stock}</td>
      <td class="row-actions">
        <button data-edit="${p.id}">Edit</button>
        <button data-del="${p.id}" class="danger">Delete</button>
      </td>
    </tr>`).join('') : `<tr><td colspan="7">No products yet. Add one, or seed sample data from Settings.</td></tr>`;
}

function openProductModal(product){
  const form = document.getElementById('productForm');
  form.reset();
  document.getElementById('deleteProductBtn').style.display = product ? 'inline-flex' : 'none';
  document.getElementById('modalTitle').textContent = product ? 'Edit Product' : 'Add Product';
  document.getElementById('pf-id').value = product ? product.id : '';
  document.getElementById('pf-name').value = product ? product.name : '';
  document.getElementById('pf-sku').value = product ? product.sku : '';
  document.getElementById('pf-category').value = product ? product.category : '';
  document.getElementById('pf-badge').value = product ? (product.badge || '') : '';
  document.getElementById('pf-price').value = product ? product.price : '';
  document.getElementById('pf-oldPrice').value = product && product.oldPrice ? product.oldPrice : '';
  document.getElementById('pf-stock').value = product ? product.stock : 20;
  document.getElementById('pf-featured').value = product && product.featured ? 'true' : 'false';
  document.getElementById('pf-desc').value = product ? product.description : '';
  document.getElementById('pf-specs').value = product && product.specs ? product.specs.map(s => `${s[0]}: ${s[1]}`).join('\n') : '';
  document.getElementById('pf-image').value = product ? (product.image || '') : '';
  document.getElementById('productModalOverlay').classList.add('open');
}
function closeProductModal(){ document.getElementById('productModalOverlay').classList.remove('open'); }

async function handleProductSave(e){
  e.preventDefault();
  const saveBtn = e.target.querySelector('button[type="submit"]');
  saveBtn.disabled = true;
  saveBtn.textContent = 'Saving…';

  try{
    const id = document.getElementById('pf-id').value || await nextProductId();
    const specsRaw = document.getElementById('pf-specs').value.trim();
    const specs = specsRaw ? specsRaw.split('\n').filter(Boolean).map(line => {
      const idx = line.indexOf(':');
      return idx > -1 ? [line.slice(0, idx).trim(), line.slice(idx + 1).trim()] : [line.trim(), ''];
    }) : [];

    const product = {
      id,
      name: document.getElementById('pf-name').value.trim(),
      sku: document.getElementById('pf-sku').value.trim(),
      category: document.getElementById('pf-category').value.trim(),
      badge: document.getElementById('pf-badge').value.trim(),
      price: Number(document.getElementById('pf-price').value) || 0,
      oldPrice: Number(document.getElementById('pf-oldPrice').value) || 0,
      stock: Number(document.getElementById('pf-stock').value) || 0,
      featured: document.getElementById('pf-featured').value === 'true',
      description: document.getElementById('pf-desc').value.trim(),
      specs,
      image: document.getElementById('pf-image').value.trim()
    };
    await upsertProduct(product);
    closeProductModal();
    await refreshProductTable();
    await refreshDashboard();
    showAdminToast('Product saved');
  }catch(err){
    showAdminToast('Error: ' + err.message);
  }finally{
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Product';
  }
}

async function handleProductDelete(){
  const id = document.getElementById('pf-id').value;
  if(!id) return;
  if(confirm('Delete this product? This cannot be undone.')){
    try{
      await deleteProduct(id);
      closeProductModal();
      await refreshProductTable();
      await refreshDashboard();
      showAdminToast('Product deleted');
    }catch(err){ showAdminToast('Error: ' + err.message); }
  }
}

/* ---------------------------------------------------------------- orders */
function setupOrdersPanel(){
  document.getElementById('refreshOrdersBtn').addEventListener('click', refreshOrderTable);
  document.getElementById('orderTableBody').addEventListener('change', async (e) => {
    const select = e.target.closest('[data-order-status]');
    if(!select) return;
    try{
      await updateOrderStatus(select.dataset.orderStatus, select.value);
      showAdminToast('Order status updated');
    }catch(err){ showAdminToast('Error: ' + err.message); }
  });
}
async function refreshOrderTable(){
  const tbody = document.getElementById('orderTableBody');
  tbody.innerHTML = `<tr><td colspan="6">Loading…</td></tr>`;
  const orders = await getOrders();
  if(!orders.length){
    tbody.innerHTML = `<tr><td colspan="6">No orders yet.</td></tr>`;
    return;
  }
  const statuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  tbody.innerHTML = orders.map(o => `
    <tr>
      <td style="font-family:var(--font-mono);font-size:.72rem;">${new Date(o.created_at).toLocaleDateString()}</td>
      <td>${o.customer_name}</td>
      <td style="font-size:.78rem;">${o.customer_email}<br>${o.customer_phone || ''}</td>
      <td style="font-size:.78rem;">${(o.items || []).map(i => `${i.qty}&times; ${i.name}`).join('<br>')}</td>
      <td style="font-family:var(--font-mono);">${fmtPrice(o.total)}</td>
      <td>
        <select data-order-status="${o.id}">
          ${statuses.map(s => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
        </select>
      </td>
    </tr>`).join('');
}

/* ---------------------------------------------------------------- site text */
const CONTENT_FIELDS = [
  'brand','tagline','heroEyebrow','heroTitle','heroSubtitle','heroCtaText','heroCtaLink',
  'heroStat1Num','heroStat1Label','heroStat2Num','heroStat2Label','heroStat3Num','heroStat3Label',
  'bannerTitle','bannerText','bannerCtaText',
  'aboutTitle','aboutBody','aboutBody2',
  'contactEmail','contactPhone','contactAddress','footerAbout'
];

function setupContentPanel(){
  document.getElementById('saveContentBtn').addEventListener('click', async () => {
    const btn = document.getElementById('saveContentBtn');
    btn.disabled = true; btn.textContent = 'Saving…';
    try{
      const content = await getContent();
      CONTENT_FIELDS.forEach(key => {
        const el = document.getElementById('f-' + key);
        if(el) content[key] = el.value;
      });
      await saveContent(content);
      showAdminToast('Site text saved');
    }catch(err){ showAdminToast('Error: ' + err.message); }
    finally{ btn.disabled = false; btn.textContent = 'Save All Text'; }
  });
  document.getElementById('cancelContentBtn').addEventListener('click', loadContentIntoForm);
}
async function loadContentIntoForm(){
  const c = await getContent();
  CONTENT_FIELDS.forEach(key => {
    const el = document.getElementById('f-' + key);
    if(el) el.value = c[key] || '';
  });
}

/* ---------------------------------------------------------------- banner / ad images */
function setupBannerPanel(){
  ['heroImage', 'bannerImage'].forEach(key => {
    document.getElementById('f-' + key).addEventListener('input', (e) => {
      document.getElementById('preview-' + key).src = e.target.value || svgPlaceholder(key, 9);
    });
    document.getElementById('upload-' + key).addEventListener('change', (e) => {
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        document.getElementById('f-' + key).value = reader.result;
        document.getElementById('preview-' + key).src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  });
  document.querySelectorAll('[data-clear-img]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.clearImg;
      document.getElementById('f-' + key).value = '';
      document.getElementById('preview-' + key).src = svgPlaceholder(key, 9);
    });
  });
  document.getElementById('saveBannerBtn').addEventListener('click', async () => {
    const btn = document.getElementById('saveBannerBtn');
    btn.disabled = true; btn.textContent = 'Saving…';
    try{
      const content = await getContent();
      content.heroImage = document.getElementById('f-heroImage').value;
      content.bannerImage = document.getElementById('f-bannerImage').value;
      await saveContent(content);
      showAdminToast('Images saved');
    }catch(err){ showAdminToast('Error: ' + err.message); }
    finally{ btn.disabled = false; btn.textContent = 'Save Images'; }
  });
  document.getElementById('cancelBannerBtn').addEventListener('click', loadBannerIntoForm);
}
async function loadBannerIntoForm(){
  const c = await getContent();
  document.getElementById('f-heroImage').value = c.heroImage || '';
  document.getElementById('preview-heroImage').src = c.heroImage || svgPlaceholder('HERO', 1);
  document.getElementById('f-bannerImage').value = c.bannerImage || '';
  document.getElementById('preview-bannerImage').src = c.bannerImage || svgPlaceholder('BANNER', 2);
}

/* ---------------------------------------------------------------- settings */
function setupSettingsPanel(){
  document.getElementById('seedProductsBtn').addEventListener('click', async () => {
    const btn = document.getElementById('seedProductsBtn');
    btn.disabled = true; btn.textContent = 'Seeding…';
    try{
      await seedDefaultProducts();
      await refreshProductTable();
      await refreshDashboard();
      showAdminToast('Sample products loaded');
    }catch(err){ showAdminToast('Error: ' + err.message); }
    finally{ btn.disabled = false; btn.textContent = 'Seed Sample Products'; }
  });
  document.getElementById('seedContentBtn').addEventListener('click', async () => {
    const btn = document.getElementById('seedContentBtn');
    btn.disabled = true; btn.textContent = 'Loading…';
    try{
      await seedDefaultContent();
      await loadContentIntoForm();
      await loadBannerIntoForm();
      showAdminToast('Default site text loaded');
    }catch(err){ showAdminToast('Error: ' + err.message); }
    finally{ btn.disabled = false; btn.textContent = 'Load Default Site Text'; }
  });
}

/* ---------------------------------------------------------------- toast */
function showAdminToast(msg){
  let toast = document.getElementById('adminToast');
  if(!toast){
    toast = document.createElement('div');
    toast.id = 'adminToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(window.__adminToastTimer);
  window.__adminToastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
