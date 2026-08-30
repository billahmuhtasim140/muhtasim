/* ==========================================================================
   MUHTASIM — cart page
   ========================================================================== */
let cartProductMap = {};

document.addEventListener('DOMContentLoaded', async () => {
  const c = await renderHeader('products.html');
  await renderFooter(c);
  await renderCartPage();

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if(!getCart().length) return;
    const form = document.getElementById('checkoutForm');
    form.style.display = form.style.display === 'none' ? 'block' : 'none';
    if(form.style.display === 'block') form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('checkoutForm').addEventListener('submit', handleCheckoutSubmit);
});

async function renderCartPage(){
  const cart = getCart();
  const layout = document.getElementById('cartLayout');
  const empty = document.getElementById('emptyCart');

  if(!cart.length){
    layout.style.display = 'none';
    empty.style.display = 'block';
    document.getElementById('checkoutForm').style.display = 'none';
    return;
  }
  layout.style.display = 'grid';
  empty.style.display = 'none';

  document.getElementById('cartItems').innerHTML = `<p style="font-family:var(--font-mono);color:var(--text-faint);">Loading cart…</p>`;

  const products = await Promise.all(cart.map(item => getProduct(item.id)));
  cartProductMap = {};
  products.forEach(p => { if(p) cartProductMap[p.id] = p; });

  const rows = cart.map(item => {
    const p = cartProductMap[item.id];
    if(!p) return '';
    return `
    <div class="cart-row" data-id="${p.id}">
      <img src="${productImage(p)}" alt="${p.name}">
      <div>
        <h3 style="margin-bottom:4px;"><a href="product.html?id=${p.id}">${p.name}</a></h3>
        <span style="font-family:var(--font-mono);font-size:.72rem;color:var(--text-faint);">${p.sku}</span>
      </div>
      <div class="qty-control">
        <button data-dec="${p.id}">&minus;</button>
        <span>${item.qty}</span>
        <button data-inc="${p.id}">+</button>
      </div>
      <span class="price">${fmtPrice(p.price * item.qty)}</span>
      <button class="rm" data-rm="${p.id}">Remove</button>
    </div>`;
  }).join('');

  document.getElementById('cartItems').innerHTML = rows;
  document.getElementById('cartItems').addEventListener('click', handleCartClick);

  const subtotal = cart.reduce((sum, item) => {
    const p = cartProductMap[item.id];
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  const shipping = subtotal > 0 && subtotal < 5000 ? 120 : 0;

  document.getElementById('sumSubtotal').textContent = fmtPrice(subtotal);
  document.getElementById('sumShipping').textContent = shipping ? fmtPrice(shipping) : 'Free';
  document.getElementById('sumTotal').textContent = fmtPrice(subtotal + shipping);
}

async function handleCartClick(e){
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  const rm = e.target.closest('[data-rm]');
  const cart = getCart();

  if(inc){
    const item = cart.find(i => i.id === inc.dataset.inc);
    updateCartQty(inc.dataset.inc, (item ? item.qty : 0) + 1);
  } else if(dec){
    const item = cart.find(i => i.id === dec.dataset.dec);
    updateCartQty(dec.dataset.dec, (item ? item.qty : 1) - 1);
  } else if(rm){
    removeFromCart(rm.dataset.rm);
  } else {
    return;
  }
  updateCartBadge();
  await renderCartPage();
}

async function handleCheckoutSubmit(e){
  e.preventDefault();
  const btn = document.getElementById('placeOrderBtn');
  const note = document.getElementById('checkoutNote');
  const cart = getCart();
  if(!cart.length) return;

  const subtotal = cart.reduce((sum, item) => {
    const p = cartProductMap[item.id];
    return sum + (p ? p.price * item.qty : 0);
  }, 0);
  const shipping = subtotal > 0 && subtotal < 5000 ? 120 : 0;

  const order = {
    name: document.getElementById('coName').value.trim(),
    email: document.getElementById('coEmail').value.trim(),
    phone: document.getElementById('coPhone').value.trim(),
    address: document.getElementById('coAddress').value.trim(),
    items: cart.map(item => ({
      id: item.id,
      name: cartProductMap[item.id] ? cartProductMap[item.id].name : item.id,
      qty: item.qty,
      price: cartProductMap[item.id] ? cartProductMap[item.id].price : 0
    })),
    subtotal, shipping, total: subtotal + shipping
  };

  btn.disabled = true;
  btn.textContent = 'Placing Order…';
  note.textContent = '';

  try{
    await placeOrder(order);
    saveCart([]);
    updateCartBadge();
    showToast('Order placed — thank you!');
    note.style.color = 'var(--accent)';
    note.textContent = 'Your order has been received. We\u2019ll contact you to confirm delivery.';
    setTimeout(renderCartPage, 600);
  }catch(err){
    console.error(err);
    note.style.color = 'var(--accent)';
    note.textContent = 'Something went wrong placing your order. Please try again.';
  }finally{
    btn.disabled = false;
    btn.textContent = 'Place Order';
  }
}
