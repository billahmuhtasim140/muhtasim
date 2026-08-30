/* ==========================================================================
   MUHTASIM — product detail page
   ========================================================================== */
let currentQty = 1;
let currentProduct = null;

document.addEventListener('DOMContentLoaded', async () => {
  const c = await renderHeader('products.html');
  await renderFooter(c);

  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');

  try{
    currentProduct = id ? await getProduct(id) : null;
  }catch(err){
    console.error(err);
    currentProduct = null;
  }

  if(!currentProduct){
    document.getElementById('pdSection').style.display = 'none';
    document.querySelector('main .section:nth-of-type(2)').style.display = 'none';
    document.getElementById('notFoundState').style.display = 'block';
    return;
  }

  renderProductDetail(currentProduct);
  await renderRelated(currentProduct);

  document.getElementById('qtyMinus').addEventListener('click', () => {
    currentQty = Math.max(1, currentQty - 1);
    document.getElementById('qtyValue').textContent = currentQty;
  });
  document.getElementById('qtyPlus').addEventListener('click', () => {
    currentQty = Math.min(99, currentQty + 1);
    document.getElementById('qtyValue').textContent = currentQty;
  });
  document.getElementById('addToCartBtn').addEventListener('click', () => {
    addToCart(currentProduct.id, currentQty);
    updateCartBadge();
    showToast(`Added ${currentQty} x "${currentProduct.name}" to cart`);
  });
  document.getElementById('relatedGrid').addEventListener('click', handleAddToCartClick);
});

function renderProductDetail(p){
  document.title = `${p.name} — MUHTASIM`;
  document.getElementById('crumbName').textContent = p.name;
  document.getElementById('pdImage').src = productImage(p);
  document.getElementById('pdImage').alt = p.name;
  document.getElementById('pdCategory').textContent = p.category;
  document.getElementById('pdName').textContent = p.name;
  document.getElementById('pdSku').textContent = `SKU // ${p.sku}`;
  document.getElementById('pdPrice').innerHTML = `${fmtPrice(p.price)}${p.oldPrice ? `<span class="old">${fmtPrice(p.oldPrice)}</span>` : ''}`;
  document.getElementById('pdDesc').textContent = p.description;
  document.getElementById('stockNote').textContent = p.stock > 0
    ? `${p.stock} units in stock — dispatched within 24 hours`
    : `Currently out of stock`;
  document.getElementById('addToCartBtn').disabled = p.stock <= 0;

  const table = document.getElementById('specTable');
  table.innerHTML = (p.specs || []).map(([label, value]) => `<tr><td>${label}</td><td>${value}</td></tr>`).join('');
}

async function renderRelated(p){
  const all = await getProducts();
  const related = all.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  const fallback = all.filter(x => x.id !== p.id).slice(0, 4);
  document.getElementById('relatedGrid').innerHTML = (related.length ? related : fallback).map(productCard).join('');
}
