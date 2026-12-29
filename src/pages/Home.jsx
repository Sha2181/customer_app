import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Home() {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedVendor, setSelectedVendor] = useState("");
  const [cart, setCart] = useState({});
  const [address, setAddress] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("10:00 AM");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/cities"), api.get("/vendors"), api.get("/services")])
      .then(([cityRes, vendorRes, serviceRes]) => {
        const rawCities = cityRes.data || [];
        const activeCities = rawCities.filter(
          (c) => !c.status || c.status.toLowerCase() === "active"
        );
        setCities(activeCities.length > 0 ? activeCities : rawCities);
        setVendors(vendorRes.data || []);
        setServices(serviceRes.data || []);
      })
      .catch((err) => console.error("Failed to load catalog:", err));
  }, []);

  const filteredVendors = selectedCity
    ? vendors.filter((v) => v.city?.toLowerCase() === selectedCity.toLowerCase())
    : vendors;

  const updateQty = (serviceId, delta) => {
    setCart((prev) => {
      const next = (prev[serviceId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[serviceId];
        return copy;
      }
      return { ...prev, [serviceId]: next };
    });
  };

  const cartItems = Object.entries(cart).map(([serviceId, quantity]) => {
    const svc = services.find((s) => s._id === serviceId);
    return { serviceId, quantity, name: svc?.name || "Service", price: Number(svc?.price) || 0 };
  });

  const estimatedTotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem("token")) {
      navigate("/auth");
      return;
    }
    if (!selectedVendor) return alert("Please select a laundry shop.");
    if (cartItems.length === 0) return alert("Please add at least one service.");

    setSubmitting(true);
    try {
      await api.post("/orders", {
        vendorId: selectedVendor,
        services: cartItems.map(({ serviceId, quantity }) => ({ serviceId, quantity })),
        address,
        pickupDate,
        pickupTime,
        paymentStatus: "Pending",
      });
      setCart({});
      setAddress("");
      navigate("/orders");
    } catch (err) {
      alert(err.response?.data?.message || "Could not place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cust-container">
      <div className="cust-glass-card cust-hero">
        <h1>Fresh Laundry, Picked Up at Your Door</h1>
        <p>Choose your city, pick a trusted local laundry partner, and schedule a pickup in seconds.</p>
      </div>

      <div className="cust-glass-card">
        <h3 style={{ marginBottom: "8px" }}>1. Choose Your Location & Laundry Shop</h3>
        <div className="cust-grid">
          <div>
            <label className="cust-label">City</label>
            <select
              className="cust-select"
              value={selectedCity}
              onChange={(e) => {
                setSelectedCity(e.target.value);
                setSelectedVendor("");
              }}
            >
              <option value="">All Cities</option>
              {cities.map((c) => {
                const cityLabel = c.city || c.name;
                return (
                  <option key={c._id} value={cityLabel}>
                    {cityLabel}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label className="cust-label">Laundry Vendor</label>
            <select
              className="cust-select"
              value={selectedVendor}
              onChange={(e) => setSelectedVendor(e.target.value)}
            >
              <option value="">-- Select a Vendor --</option>
              {filteredVendors.map((v) => (
                <option key={v._id} value={v._id}>
                  {v.businessName} ({v.city})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="cust-glass-card">
        <h3 style={{ marginBottom: "14px" }}>2. Select Services</h3>
        <div className="cust-grid">
          {services.map((svc) => {
            const qty = cart[svc._id] || 0;
            return (
              <div key={svc._id} className="cust-service-card">
                <div>
                  <h4>{svc.name}</h4>
                  <p style={{ fontSize: "13px", color: "#4b6b5c", marginTop: "4px" }}>
                    {svc.description || "Professional care & quick turnaround"}
                  </p>
                </div>
                <div className="cust-qty-row">
                  <span className="cust-price">₹{svc.price}</span>
                  {qty === 0 ? (
                    <button className="cust-btn" onClick={() => updateQty(svc._id, 1)}>
                      + Add
                    </button>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <button className="cust-btn cust-btn-outline" onClick={() => updateQty(svc._id, -1)}>
                        -
                      </button>
                      <strong>{qty}</strong>
                      <button className="cust-btn" onClick={() => updateQty(svc._id, 1)}>
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {cartItems.length > 0 && (
        <form className="cust-glass-card" onSubmit={handlePlaceOrder}>
          <h3 style={{ marginBottom: "12px" }}>3. Pickup Details & Checkout</h3>
          <p style={{ fontSize: "14px", color: "#4b6b5c", marginBottom: "12px" }}>
            Estimated Total: <strong style={{ color: "#059669", fontSize: "18px" }}>₹{estimatedTotal}</strong>{" "}
            ({cartItems.reduce((s, i) => s + i.quantity, 0)} items)
          </p>

          <label className="cust-label">Pickup Address</label>
          <input
            className="cust-input"
            type="text"
            required
            placeholder="House/Flat No, Street, Landmark"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <div className="cust-grid" style={{ marginTop: "6px" }}>
            <div>
              <label className="cust-label">Pickup Date</label>
              <input
                className="cust-input"
                type="date"
                required
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
              />
            </div>
            <div>
              <label className="cust-label">Pickup Time</label>
              <select
                className="cust-select"
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
              >
                <option>09:00 AM</option>
                <option>10:00 AM</option>
                <option>12:00 PM</option>
                <option>03:00 PM</option>
                <option>06:00 PM</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="cust-btn"
            style={{ width: "100%", marginTop: "20px", padding: "14px", fontSize: "15px" }}
          >
            {submitting ? "Placing Order..." : `Confirm Pickup • ₹${estimatedTotal}`}
          </button>
        </form>
      )}
    </div>
  );
}

export default Home;