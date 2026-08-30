/* ==========================================================================
   MUHTASIM — products page
   ========================================================================== */
let currentCategory = 'All';
let currentSearch = '';
let allProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
  const c = await renderHeader('products.html');
  await renderFooter(c);

  const params = new URLSearchParams(window.location.search);
  if(params.get('cat')) currentCategory = params.get('cat');

  const grid = document.getElementById('productGrid');
  grid.innerHTML = `<p style="font-family:var(--font-mono);color:var(--text-faint);">Loading products…</p>`;

  try{
    allProducts = await getProducts();
  }catch(err){
    console.error(err);
    grid.innerHTML = `<p style="font-family:var(--font-mono);color:var(--accent);">Couldn't load products. Check your connection.</p>`;
    return;
  }

  renderCategoryStrip();
  renderProducts();

  document.getElementById('searchInput').addEventListener('input', (e) => {
    currentSearch = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  grid.addEventListener('click', handleAddToCartClick);
});

function renderCategoryStrip(){
  const cats = ['All', ...new Set(allProducts.map(p => p.category))];
  const strip = document.getElementById('catStrip');
  strip.innerHTML = cats.map(cat =>
    `<button class="cat-chip ${cat === currentCategory ? 'active' : ''}" data-cat="${cat}">${cat}</button>`
  ).join('');
  strip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if(!btn) return;
    currentCategory = btn.dataset.cat;
    [...strip.children].forEach(c => c.classList.toggle('active', c === btn));
    renderProducts();
  });
}

function renderProducts(){
  let list = allProducts;
  if(currentCategory !== 'All') list = list.filter(p => p.category === currentCategory);
  if(currentSearch) list = list.filter(p => p.name.toLowerCase().includes(currentSearch) || p.sku.toLowerCase().includes(currentSearch));

  document.getElementById('resultCount').textContent = `${list.length} product${list.length === 1 ? '' : 's'} found`;
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');

  if(!list.length){
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  grid.innerHTML = list.map(productCard).join('');
}
