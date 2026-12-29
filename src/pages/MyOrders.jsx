import { useEffect, useState } from "react";
import api from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    api
      .get("/orders")
      .then((res) => {
        const all = res.data || [];
        const mine = user?._id
          ? all.filter((o) => o.customerId?._id === user._id || o.customerId === user._id)
          : all;
        setOrders(mine);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="cust-container">Loading your orders...</div>;

  return (
    <div className="cust-container">
      <div className="cust-glass-card">
        <h2 style={{ marginBottom: "16px" }}>My Orders</h2>
        {orders.length === 0 ? (
          <p style={{ color: "#4b6b5c" }}>You haven't placed any laundry orders yet.</p>
        ) : (
          orders.map((order) => (
            <div key={order._id} className="cust-order-row">
              <div>
                <strong>Order #{order._id.slice(-6).toUpperCase()}</strong>
                <p style={{ fontSize: "13px", color: "#4b6b5c", marginTop: "4px" }}>
                  {order.vendorId?.businessName || "Laundry Vendor"} • {order.pickupDate} ({order.pickupTime})
                </p>
                <p style={{ fontSize: "13px", color: "#4b6b5c" }}>{order.address}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="cust-price">₹{order.totalAmount}</div>
                <div style={{ display: "flex", gap: "8px", marginTop: "6px", justifyContent: "flex-end" }}>
                  <span className="cust-badge">{order.orderStatus}</span>
                  <span
                    className={`cust-badge ${
                      order.paymentStatus === "Paid" ? "" : "cust-badge-warn"
                    }`}
                  >
                    {order.paymentStatus}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default MyOrders;