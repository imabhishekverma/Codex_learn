export default function OrdersPanel({ orders, money }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>Orders</h2>
        <span>{orders.length}</span>
      </div>

      {orders.length === 0 ? (
        <p className="empty-copy">Completed purchases appear here.</p>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <article className="order-row" key={order.id}>
              <div>
                <strong>Order #{order.id}</strong>
                <span>{new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <strong>{money(order.totalCents)}</strong>
              <ul>
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.title} x {item.quantity}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
