/* ==========================================================================
   MUHTASIM — home page
   ========================================================================== */
document.addEventListener('DOMContentLoaded', async () => {
  const grid = document.getElementById('featuredGrid');
  grid.innerHTML = `<p style="font-family:var(--font-mono);color:var(--text-faint);">Loading products…</p>`;

  const c = await renderHeader('index.html');
  await renderFooter(c);

  setText('heroEyebrow', c.heroEyebrow);
  setText('heroTitle', c.heroTitle);
  setText('heroSubtitle', c.heroSubtitle);
  setText('stat1num', c.heroStat1Num); setText('stat1label', c.heroStat1Label);
  setText('stat2num', c.heroStat2Num); setText('stat2label', c.heroStat2Label);
  setText('stat3num', c.heroStat3Num); setText('stat3label', c.heroStat3Label);

  const heroBtn = document.getElementById('heroCtaBtn');
  heroBtn.textContent = c.heroCtaText || 'Shop All Products';
  heroBtn.href = c.heroCtaLink || 'products.html';

  document.getElementById('heroImage').src = c.heroImage || svgPlaceholder('MUHTASIM // FEATURED', 1);

  setText('bannerTitle', c.bannerTitle);
  setText('bannerText', c.bannerText);
  const bannerBtn = document.getElementById('bannerCtaBtn');
  bannerBtn.textContent = c.bannerCtaText || 'View Deals';
  document.getElementById('bannerImage').src = c.bannerImage || svgPlaceholder('SEASON SALE', 2);

  try{
    const allProducts = await getProducts();
    const featured = allProducts.filter(p => p.featured).slice(0, 8);
    const list = featured.length ? featured : allProducts.slice(0, 4);
    grid.innerHTML = list.length
      ? list.map(productCard).join('')
      : `<p style="font-family:var(--font-mono);color:var(--text-faint);">No products yet — add some from the admin panel.</p>`;
    grid.addEventListener('click', handleAddToCartClick);
  }catch(err){
    console.error(err);
    grid.innerHTML = `<p style="font-family:var(--font-mono);color:var(--accent);">Couldn't load products. Check your connection.</p>`;
  }
});

function setText(id, value){
  const el = document.getElementById(id);
  if(el && value !== undefined) el.textContent = value;
}
