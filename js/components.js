/* ==========================================================================
   MUHTASIM — shared header / footer / toast
   ========================================================================== */

async function renderHeader(activePage, preloadedContent){
  const c = preloadedContent || await getContent();
  const el = document.getElementById('site-header');
  if(!el) return;
  const links = [
    ['index.html', 'Home'],
    ['products.html', 'Products'],
    ['about.html', 'About'],
    ['contact.html', 'Contact']
  ];
  el.innerHTML = `
    <div class="announce">${c.bannerTitle || 'Free shipping on orders over \u09F35,000'}</div>
    <div class="header-inner container">
      <a href="index.html" class="logo">${c.brand || 'MUHTASIM'}<span class="dot">.</span><small>${c.tagline || 'TECH'}</small></a>
      <nav class="nav-links" id="navLinks">
        ${links.map(([href, label]) => `<a href="${href}" class="${activePage===href?'active':''}">${label}</a>`).join('')}
      </nav>
      <div class="header-actions">
        <a href="admin.html" class="icon-btn" title="Admin panel" aria-label="Admin panel">${iconAdmin()}</a>
        <a href="cart.html" class="icon-btn" title="Cart" aria-label="Cart">
          ${iconCart()}
          <span class="cart-count" id="cartCount">0</span>
        </a>
        <button class="nav-toggle" id="navToggle" aria-label="Menu">${iconMenu()}</button>
      </div>
    </div>`;
  document.getElementById('navToggle').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });
  updateCartBadge();
  return c;
}

async function renderFooter(preloadedContent){
  const c = preloadedContent || await getContent();
  const el = document.getElementById('site-footer');
  if(!el) return;
  el.innerHTML = `
    <div class="container">
      <div class="footer-grid">
        <div>
          <div class="logo" style="margin-bottom:14px;">${c.brand || 'MUHTASIM'}<span class="dot">.</span></div>
          <p style="max-width:34ch;font-size:.88rem;">${c.footerAbout || ''}</p>
        </div>
        <div>
          <h4>Shop</h4>
          <ul>
            <li><a href="products.html">All Products</a></li>
            <li><a href="products.html?cat=Audio">Audio</a></li>
            <li><a href="products.html?cat=Peripherals">Peripherals</a></li>
            <li><a href="products.html?cat=Computers">Computers</a></li>
          </ul>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li><a href="about.html">About Muhtasim</a></li>
            <li><a href="contact.html">Contact</a></li>
            <li><a href="admin.html">Admin Panel</a></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul>
            <li>${c.contactEmail || ''}</li>
            <li>${c.contactPhone || ''}</li>
            <li>${c.contactAddress || ''}</li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>&copy; ${new Date().getFullYear()} ${c.brand || 'MUHTASIM'}. All rights reserved.</span>
        <span>Built with HTML / CSS / JS</span>
      </div>
    </div>`;
}

function updateCartBadge(){
  const badge = document.getElementById('cartCount');
  if(badge) badge.textContent = cartCount();
}

function showToast(message){
  let toast = document.getElementById('toast');
  if(!toast){
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function iconCart(){
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`;
}
function iconAdmin(){
  return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/></svg>`;
}
function iconMenu(){
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M3 12h18M3 18h18"/></svg>`;
}

/* ---------- shared product card + add-to-cart (used by home / products / product pages) ---------- */
function productCard(p){
  return `
  <article class="card" data-id="${p.id}">
    <a href="product.html?id=${p.id}" class="card-media">
      <span class="card-sku">${p.sku}</span>
      ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ''}
      <img src="${productImage(p)}" alt="${p.name}" loading="lazy">
    </a>
    <div class="card-body">
      <span class="card-cat">${p.category}</span>
      <h3><a href="product.html?id=${p.id}">${p.name}</a></h3>
      <div class="card-specs">${(p.specs && p.specs[0]) ? p.specs[0][1] : ''}</div>
      <div class="card-footer">
        <span class="price">${fmtPrice(p.price)}${p.oldPrice ? `<span class="old">${fmtPrice(p.oldPrice)}</span>` : ''}</span>
        <button class="card-add" data-add="${p.id}" title="Add to cart" aria-label="Add to cart">+</button>
      </div>
    </div>
  </article>`;
}

async function handleAddToCartClick(e){
  const btn = e.target.closest('[data-add]');
  if(!btn) return;
  e.preventDefault();
  addToCart(btn.dataset.add, 1);
  updateCartBadge();
  const p = await getProduct(btn.dataset.add);
  showToast(`Added "${p ? p.name : 'item'}" to cart`);
}
