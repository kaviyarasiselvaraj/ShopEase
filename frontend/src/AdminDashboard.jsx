import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://shopease-q4ec.onrender.com";

const API_URL = `${API_BASE_URL}/api/products`;
const USERS_API_URL = `${API_BASE_URL}/api/users`;
const ORDERS_API_URL = `${API_BASE_URL}/api/orders`;

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const emptyForm = {
  name: "",
  category: "Fashion",
  subCategory: "",
  price: "",
  oldPrice: "",
  rating: "0",
  image: "",
  description: "",
  colors: "",
  sizes: "",
  stock: "",
  tag: "",
};

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function AdminDashboard({ user, onLogout }) {
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [error, setError] = useState("");
  const [usersError, setUsersError] = useState("");
  const [ordersError, setOrdersError] = useState("");

  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");

  const token = localStorage.getItem("shopeaseToken");

  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load products");
      }

      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    setUsersLoading(true);
    setUsersError("");

    try {
      const response = await fetch(USERS_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load users");
      }

      setUsers(data.users || []);
    } catch (err) {
      setUsersError(err.message);
    } finally {
      setUsersLoading(false);
    }
  }

  async function loadOrders() {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const response = await fetch(ORDERS_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load orders");
      }

      setOrders(data.orders || []);
    } catch (err) {
      setOrdersError(err.message);
    } finally {
      setOrdersLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
    loadUsers();
    loadOrders();
  }, []);

  function openAddForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEditForm(product) {
    const parseValues = (value) => {
      if (Array.isArray(value)) return value.join(", ");

      try {
        return JSON.parse(value || "[]").join(", ");
      } catch {
        return "";
      }
    };

    setForm({
      name: product.name || "",
      category: product.category || "Fashion",
      subCategory: product.subCategory || "",
      price: product.price ?? "",
      oldPrice: product.oldPrice ?? "",
      rating: product.rating ?? "0",
      image: product.image || "",
      description: product.description || "",
      colors: parseValues(product.colors),
      sizes: parseValues(product.sizes),
      stock: product.stock ?? "",
      tag: product.tag || "",
    });

    setEditingId(product.id);
    setShowForm(true);
  }

  async function saveProduct(e) {
    e.preventDefault();

    const payload = {
      ...form,
      price: Number(form.price),
      oldPrice: Number(form.oldPrice || 0),
      rating: Number(form.rating || 0),
      stock: Number(form.stock || 0),
      colors: form.colors.split(",").map((v) => v.trim()).filter(Boolean),
      sizes: form.sizes.split(",").map((v) => v.trim()).filter(Boolean),
    };

    try {
      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save product");
      }

      alert(data.message);
      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete product");
      }

      alert(data.message);
      loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    setUpdatingOrderId(orderId);

    try {
      const response = await fetch(`${ORDERS_API_URL}/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update order status");
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      alert("Order status updated successfully!");
    } catch (err) {
      alert(err.message);
      loadOrders();
    } finally {
      setUpdatingOrderId(null);
    }
  }

  function updateField(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function changeTab(tab) {
    setActiveTab(tab);
    setShowForm(false);

    if (tab === "Users") {
      loadUsers();
    }

    if (tab === "Orders") {
      loadOrders();
    }
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">
          shop<span>ease.</span>
        </h2>

        <p className="admin-label">ADMIN PANEL</p>

        {["Dashboard", "Products", "Orders", "Users"].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "admin-nav active" : "admin-nav"}
            onClick={() => changeTab(tab)}
          >
            {tab === "Dashboard" && "▦"}
            {tab === "Products" && "□"}
            {tab === "Orders" && "♧"}
            {tab === "Users" && "♙"}
            <span>{tab}</span>
          </button>
        ))}

        <button className="admin-logout" onClick={onLogout}>
          ↪ Logout
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p>SHOPEASE MANAGEMENT</p>
            <h2>{activeTab}</h2>
          </div>

          <div className="admin-profile">
            <span>♙</span>
            <div>
              <strong>{user?.name || "Admin"}</strong>
              <small>Administrator</small>
            </div>
          </div>
        </header>

        {activeTab === "Dashboard" && (
          <>
            <div className="admin-welcome">
              <div>
                <p>WELCOME BACK</p>
                <h1>Admin Dashboard</h1>
                <span>Manage your ShopEase store from one place.</span>
              </div>
              <span className="admin-welcome-icon">▦</span>
            </div>

            <div className="admin-stats">
              <div className="admin-stat-card">
                <span>Total Products</span>
                <h2>{products.length}</h2>
                <small>Products in your store</small>
              </div>

              <div className="admin-stat-card">
                <span>Low Stock Products</span>
                <h2>
                  {products.filter((p) => Number(p.stock) < 5).length}
                </h2>
                <small>Products with fewer than 5 items</small>
              </div>

              <div className="admin-stat-card">
                <span>Total Orders</span>
                <h2>{orders.length}</h2>
                <small>Orders received by your store</small>
              </div>

              <div className="admin-stat-card">
                <span>Total Users</span>
                <h2>{users.length}</h2>
                <small>Registered users</small>
              </div>
            </div>

            <section className="admin-panel">
              <div className="admin-panel-heading">
                <div>
                  <p>STORE INVENTORY</p>
                  <h2>Recent Products</h2>
                </div>

                <button onClick={() => changeTab("Products")}>
                  Manage Products →
                </button>
              </div>

              {loading ? (
                <p>Loading products...</p>
              ) : error ? (
                <p className="admin-error">{error}</p>
              ) : (
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.slice(0, 5).map((product) => (
                        <tr key={product.id}>
                          <td>{product.name}</td>
                          <td>{product.category}</td>
                          <td>{formatPrice(product.price)}</td>
                          <td>{product.stock}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "Products" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <p>INVENTORY MANAGEMENT</p>
                <h2>Manage Products</h2>
              </div>

              <button onClick={openAddForm}>+ Add Product</button>
            </div>

            {showForm && (
              <form className="admin-product-form" onSubmit={saveProduct}>
                <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>

                <div className="admin-form-grid">
                  <label>
                    Product Name *
                    <input name="name" value={form.name} onChange={updateField} required />
                  </label>

                  <label>
                    Category *
                    <select name="category" value={form.category} onChange={updateField}>
                      {["Fashion", "Electronics", "Home", "Beauty", "Footwear", "Accessories", "Sports", "Books", "Toys", "Grocery", "Kitchen", "Automotive"].map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </select>
                  </label>

                  <label>
                    Subcategory
                    <input name="subCategory" value={form.subCategory} onChange={updateField} />
                  </label>

                  <label>
                    Price *
                    <input name="price" type="number" min="0" value={form.price} onChange={updateField} required />
                  </label>

                  <label>
                    Old Price
                    <input name="oldPrice" type="number" min="0" value={form.oldPrice} onChange={updateField} />
                  </label>

                  <label>
                    Rating
                    <input name="rating" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={updateField} />
                  </label>

                  <label>
                    Stock *
                    <input name="stock" type="number" min="0" value={form.stock} onChange={updateField} required />
                  </label>

                  <label>
                    Product Tag
                    <input name="tag" value={form.tag} onChange={updateField} placeholder="New / Bestseller" />
                  </label>

                  <label className="admin-full-field">
                    Image URL
                    <input name="image" value={form.image} onChange={updateField} />
                  </label>

                  <label className="admin-full-field">
                    Description
                    <textarea name="description" value={form.description} onChange={updateField} />
                  </label>

                  <label>
                    Colors (comma separated)
                    <input name="colors" value={form.colors} onChange={updateField} placeholder="Black, White" />
                  </label>

                  <label>
                    Sizes (comma separated)
                    <input name="sizes" value={form.sizes} onChange={updateField} placeholder="S, M, L" />
                  </label>
                </div>

                <div className="admin-form-actions">
                  <button type="submit">
                    {editingId ? "Update Product" : "Save Product"}
                  </button>

                  <button
                    type="button"
                    className="admin-cancel"
                    onClick={() => setShowForm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <p>Loading products...</p>
            ) : error ? (
              <p className="admin-error">{error}</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{product.category}</td>
                        <td>{formatPrice(product.price)}</td>
                        <td>{product.stock}</td>
                        <td>
                          <div className="admin-row-actions">
                            <button onClick={() => openEditForm(product)}>Edit</button>
                            <button
                              className="delete-btn"
                              onClick={() => deleteProduct(product.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeTab === "Orders" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <p>ORDER MANAGEMENT</p>
                <h2>Customer Orders ({orders.length})</h2>
              </div>

              <button onClick={loadOrders} disabled={ordersLoading}>
                {ordersLoading ? "Refreshing..." : "↻ Refresh Orders"}
              </button>
            </div>

            {ordersLoading ? (
              <p>Loading orders...</p>
            ) : ordersError ? (
              <p className="admin-error">{ordersError}</p>
            ) : orders.length === 0 ? (
              <p>No orders received yet.</p>
            ) : (
              <div className="admin-orders-list">
                {orders.map((order) => (
                  <article className="admin-panel admin-order-card" key={order.id}>
                    <div className="admin-panel-heading">
                      <div>
                        <p>ORDER #{order.id}</p>
                        <h3>{order.customer_name}</h3>
                        <small>{formatDate(order.created_at)}</small>
                      </div>

                      <strong>{formatPrice(order.total)}</strong>
                    </div>

                    <div className="admin-order-details">
                      <div>
                        <strong>Contact Details</strong>
                        <p>{order.email}</p>
                        <p>{order.phone}</p>
                      </div>

                      <div>
                        <strong>Delivery Address</strong>
                        <p>{order.address}</p>
                        <p>
                          {order.city}, {order.state} - {order.pincode}
                        </p>
                      </div>

                      <div>
                        <strong>Payment Method</strong>
                        <p>{order.payment_method}</p>
                      </div>
                    </div>

                    <div className="admin-order-items">
                      <strong>Ordered Products</strong>

                      {order.items?.map((item) => (
                        <div className="admin-order-item" key={item.id}>
                          <div>
                            <strong>{item.name}</strong>
                            <small>
                              Quantity: {item.quantity}
                              {item.size ? ` · Size: ${item.size}` : ""}
                              {item.color ? ` · Color: ${item.color}` : ""}
                            </small>
                          </div>

                          <span>
                            {formatPrice(Number(item.price) * Number(item.quantity))}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="admin-order-total">
                      <span>Subtotal: {formatPrice(order.subtotal)}</span>
                      <span>Delivery: {formatPrice(order.delivery)}</span>
                      <span>Discount: -{formatPrice(order.discount)}</span>
                      <strong>Total: {formatPrice(order.total)}</strong>
                    </div>

                    <div className="admin-order-status">
                      <label htmlFor={`order-status-${order.id}`}>
                        Order Status
                      </label>

                      <select
                        id={`order-status-${order.id}`}
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(e) =>
                          updateOrderStatus(order.id, e.target.value)
                        }
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      {updatingOrderId === order.id && (
                        <small>Updating status...</small>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "Users" && (
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div>
                <p>USER MANAGEMENT</p>
                <h2>Registered Users ({users.length})</h2>
              </div>

              <button onClick={loadUsers} disabled={usersLoading}>
                {usersLoading ? "Refreshing..." : "↻ Refresh Users"}
              </button>
            </div>

            {usersLoading ? (
              <p>Loading users...</p>
            ) : usersError ? (
              <p className="admin-error">{usersError}</p>
            ) : users.length === 0 ? (
              <p>No registered users found.</p>
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((item) => (
                      <tr key={item.id}>
                        <td>{item.id}</td>
                        <td>{item.name}</td>
                        <td>{item.email}</td>
                        <td>
                          <span className="admin-user-role">
                            {item.role}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default AdminDashboard;