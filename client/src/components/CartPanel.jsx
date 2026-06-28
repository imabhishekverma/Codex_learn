export default function CartPanel({
  cart,
  busy,
  money,
  onUpdate,
  onRemove,
  onCheckout,
  onRequireAuth,
  user
}) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Cart</h2>
        <span>{cart.count} items</span>
      </div>

      {cart.items.length === 0 ? (
        <p className="empty-copy">Your cart is empty.</p>
      ) : (
        <div className="cart-list">
          {cart.items.map((item) => (
            <div className="cart-row" key={item.game.id}>
              <img src={item.game.imageUrl} alt="" />
              <div>
                <strong>{item.game.title}</strong>
                <span>{money(item.subtotalCents)}</span>
                <div className="quantity-row">
                  <button disabled={busy} onClick={() => onUpdate(item.game.id, item.quantity - 1)}>
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button disabled={busy} onClick={() => onUpdate(item.game.id, item.quantity + 1)}>
                    +
                  </button>
                  <button className="text-danger" disabled={busy} onClick={() => onRemove(item.game.id)}>
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="checkout-row">
        <span>Total</span>
        <strong>{money(cart.totalCents)}</strong>
      </div>

      {user ? (
        <button className="dark-button full-button" disabled={busy || cart.items.length === 0} onClick={onCheckout}>
          Buy now
        </button>
      ) : (
        <button className="dark-button full-button" onClick={onRequireAuth}>Login to buy</button>
      )}
    </section>
  );
}
