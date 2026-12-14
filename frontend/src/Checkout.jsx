
import { useState } from "react";
import "./Checkout.css";

function formatPrice(price) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

function Checkout({
  cart,
  onPlaceOrder,
  onBack,
  couponApplied,
  placingOrder = false,
}) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    payment: "Cash on Delivery",
  });

  const [errors, setErrors] = useState({});

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = subtotal - discount + delivery;

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "phone" || name === "pincode") {
      const digits = value.replace(/\D/g, "");
      setForm((previous) => ({ ...previous, [name]: digits }));
    } else {
      setForm((previous) => ({ ...previous, [name]: value }));
    }

    setErrors((previous) => ({ ...previous, [name]: "" }));
  }

  function validateForm() {
    const newErrors = {};

    if (form.fullName.trim().length < 3) {
      newErrors.fullName = "Enter your full name.";
    }

    if (!/^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(form.email.trim())) {
      newErrors.email = "Enter a valid Gmail address ending with @gmail.com.";
    }

    if (!/^[0-9]{10}$/.test(form.phone)) {
      newErrors.phone = "Mobile number must contain exactly 10 digits.";
    }

    if (form.address.trim().length < 5) {
      newErrors.address = "Enter your complete delivery address.";
    }

    if (form.city.trim().length < 2) {
      newErrors.city = "Enter your city.";
    }

    if (form.state.trim().length < 2) {
      newErrors.state = "Enter your state.";
    }

    if (!/^[0-9]{6}$/.test(form.pincode)) {
      newErrors.pincode = "PIN code must contain exactly 6 digits.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function submitOrder(e) {
    e.preventDefault();

    if (placingOrder) return;

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!validateForm()) {
      alert("Please correct the highlighted details.");
      return;
    }

    onPlaceOrder({
      customer: form,
      subtotal,
      discount,
      delivery,
      total,
      items: cart,
    });
  }

  return (
    <div className="checkout-page">
      <header className="checkout-top">
        <button type="button" onClick={onBack} disabled={placingOrder}>
          ← Continue Shopping
        </button>

        <h1>shop<span>ease.</span></h1>

        <p>SECURE CHECKOUT</p>
      </header>

      <div className="checkout-heading">
        <p className="eyebrow">ALMOST THERE</p>
        <h2>Complete your order.</h2>
        <p>Enter your details and choose your preferred payment method.</p>
      </div>

      <form className="checkout-layout" onSubmit={submitOrder} noValidate>
        <div className="checkout-form">
          <section className="checkout-card">
            <div className="checkout-section-title">
              <span>01</span>
              <div>
                <h3>Contact Information</h3>
                <p>How can we reach you?</p>
              </div>
            </div>

            <div className="checkout-fields">
              <label className="full-field">
                Full Name
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  disabled={placingOrder}
                />
                {errors.fullName && <small>{errors.fullName}</small>}
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  placeholder="example@gmail.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                  disabled={placingOrder}
                />
                {errors.email && <small>{errors.email}</small>}
              </label>

              <label>
                Mobile Number
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  required
                  disabled={placingOrder}
                />
                {errors.phone && <small>{errors.phone}</small>}
              </label>
            </div>
          </section>

          <section className="checkout-card">
            <div className="checkout-section-title">
              <span>02</span>
              <div>
                <h3>Delivery Address</h3>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <div className="checkout-fields">
              <label className="full-field">
                Street Address
                <textarea
                  name="address"
                  placeholder="House number, street, area..."
                  rows="3"
                  value={form.address}
                  onChange={handleChange}
                  required
                  disabled={placingOrder}
                />
                {errors.address && <small>{errors.address}</small>}
              </label>

              <label>
                City
                <input
                  type="text"
                  name="city"
                  placeholder="Your city"
                  value={form.city}
                  onChange={handleChange}
                  required
                  disabled={placingOrder}
                />
                {errors.city && <small>{errors.city}</small>}
              </label>

              <label>
                State
                <input
                  type="text"
                  name="state"
                  placeholder="Your state"
                  value={form.state}
                  onChange={handleChange}
                  required
                  disabled={placingOrder}
                />
                {errors.state && <small>{errors.state}</small>}
              </label>

              <label className="full-field">
                PIN Code
                <input
                  type="text"
                  name="pincode"
                  placeholder="6-digit PIN code"
                  value={form.pincode}
                  onChange={handleChange}
                  maxLength={6}
                  inputMode="numeric"
                  required
                  disabled={placingOrder}
                />
                {errors.pincode && <small>{errors.pincode}</small>}
              </label>
            </div>
          </section>

          <section className="checkout-card">
            <div className="checkout-section-title">
              <span>03</span>
              <div>
                <h3>Payment Method</h3>
                <p>Select how you would like to pay.</p>
              </div>
            </div>

            <div className="payment-options">
              {[
                {
                  name: "Cash on Delivery",
                  description: "Pay when your order arrives.",
                },
                {
                  name: "UPI",
                  description: "UPI payment integration coming soon.",
                },
                {
                  name: "Credit / Debit Card",
                  description: "Card payment integration coming soon.",
                },
              ].map((method) => (
                <label
                  key={method.name}
                  className={
                    form.payment === method.name ? "payment-selected" : ""
                  }
                >
                  <input
                    type="radio"
                    name="payment"
                    value={method.name}
                    checked={form.payment === method.name}
                    onChange={handleChange}
                    disabled={placingOrder}
                  />
                  <span>
                    <strong>{method.name}</strong>
                    <small>{method.description}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          <button
            className="place-order-btn"
            type="submit"
            disabled={placingOrder}
          >
            {placingOrder
              ? "PLACING YOUR ORDER..."
              : `PLACE ORDER — ${formatPrice(total)} ↗`}
          </button>

          <p className="checkout-security">
            🔒 Your information is used only for order processing.
          </p>
        </div>

        <aside className="checkout-summary">
          <h3>Order Summary</h3>
          <p>{cart.length} different products in your bag</p>

          <div className="checkout-items">
            {cart.map((item) => (
              <div
                className="checkout-item"
                key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
              >
                <img src={item.image} alt={item.name} />

                <div>
                  <strong>{item.name}</strong>
                  <small>
                    Qty: {item.quantity}
                    {item.selectedSize ? ` · ${item.selectedSize}` : ""}
                  </small>
                  <b>{formatPrice(item.price * item.quantity)}</b>
                </div>
              </div>
            ))}
          </div>

          <div className="checkout-totals">
            <div>
              <span>Subtotal</span>
              <b>{formatPrice(subtotal)}</b>
            </div>

            <div>
              <span>Delivery</span>
              <b>{delivery === 0 ? "FREE" : formatPrice(delivery)}</b>
            </div>

            {couponApplied && (
              <div>
                <span>Discount</span>
                <b>-{formatPrice(discount)}</b>
              </div>
            )}

            <div className="checkout-grand-total">
              <span>Total Amount</span>
              <b>{formatPrice(total)}</b>
            </div>
          </div>

          <div className="checkout-promise">
            <span>✓</span>
            <p>Carefully packed and delivered to your doorstep.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}

export default Checkout;
