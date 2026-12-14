
import { useEffect, useMemo, useState } from "react";
import Checkout from "./Checkout";
import Login from "./Login";
import Register from "./Register";
import AdminDashboard from "./AdminDashboard";
import "./App.css";

const API_URL = "http://localhost:5001/api/products";
const ORDERS_API_URL = "http://localhost:5001/api/orders";

const categories = [
  "All Products", "Fashion", "Electronics", "Home", "Beauty",
  "Footwear", "Accessories", "Sports", "Books", "Toys",
  "Grocery", "Kitchen", "Automotive",
];

const categoryImages = {
  Fashion: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
  Electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=700",
  Home: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700",
  Beauty: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=700",
  Footwear: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700",
  Accessories: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=700",
};

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString("en-IN")}`;
}

function parseArray(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeCategory, setActiveCategory] = useState("All Products");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOnly, setWishlistOnly] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);

  const [authView, setAuthView] = useState(null);

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("shopeaseUser") || "null");
    } catch {
      return null;
    }
  });

  function handleLogin(data) {
    if (data.token) {
      localStorage.setItem("shopeaseToken", data.token);
    }

    const loggedInUser = data.user || data.profile || null;

    if (loggedInUser) {
      localStorage.setItem("shopeaseUser", JSON.stringify(loggedInUser));
      setUser(loggedInUser);
    }

    setAuthView(null);
  }

  function handleRegister(data) {
    if (data.token) {
      handleLogin(data);
    } else {
      setAuthView("login");
    }
  }

  function handleLogout() {
    localStorage.removeItem("shopeaseToken");
    localStorage.removeItem("shopeaseUser");

    setUser(null);
    setAuthView(null);
    setCheckoutOpen(false);
    setCartOpen(false);
    setSelectedProduct(null);

    alert("You have logged out successfully.");
  }

  async function fetchProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!data.success || !Array.isArray(data.products)) {
        throw new Error("Invalid product response");
      }

      const formattedProducts = data.products.map((product) => ({
        ...product,
        id: Number(product.id),
        name: product.name || "Unnamed Product",
        category: product.category || "",
        subCategory: product.subCategory ?? product.subcategory ?? "",
        price: Number(product.price || 0),
        oldPrice: Number(product.oldPrice ?? product.old_price ?? 0),
        rating: Number(product.rating || 0),
        stock: Number(product.stock || 0),
        colors: parseArray(product.colors),
        sizes: parseArray(product.sizes),
        image: product.image || "",
        description: product.description || "",
      }));

      setProducts(formattedProducts);
    } catch (err) {
      console.error("ShopEase Product Fetch Error:", err);
      setError(
        "Unable to connect to ShopEase server. Please check whether the backend is running on port 5001."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (checkoutOpen) {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    }
  }, [checkoutOpen]);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (activeCategory !== "All Products") {
      result = result.filter(
        (product) => product.category === activeCategory
      );
    }

    if (wishlistOnly) {
      result = result.filter((product) =>
        wishlist.includes(product.id)
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          product.subCategory.toLowerCase().includes(query)
      );
    }

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "rating") result.sort((a, b) => b.rating - a.rating);

    return result;
  }, [products, activeCategory, search, sort, wishlistOnly, wishlist]);

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const delivery = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const grandTotal = subtotal - discount + delivery;

  function goHome() {
    setActiveCategory("All Products");
    setWishlistOnly(false);
    setSearch("");
    setSort("featured");
    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(product, size = "", color = "") {
    setCart((previous) => {
      const existing = previous.find(
        (item) =>
          item.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor === color
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Maximum available stock reached.");
          return previous;
        }

        return previous.map((item) =>
          item.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor === color
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...previous,
        {
          ...product,
          quantity: 1,
          selectedSize: size,
          selectedColor: color,
        },
      ];
    });

    setSelectedProduct(null);
    setCartOpen(true);
  }

  function changeQuantity(id, size, color, amount) {
    setCart((previous) =>
      previous
        .map((item) => {
          if (
            item.id === id &&
            item.selectedSize === size &&
            item.selectedColor === color
          ) {
            const nextQuantity = item.quantity + amount;

            if (nextQuantity > item.stock) {
              alert("Only available stock can be ordered.");
              return item;
            }

            return { ...item, quantity: nextQuantity };
          }

          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleWishlist(id) {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  }

  function openProduct(product) {
    setSelectedProduct(product);
    setSelectedSize(product.sizes?.[0] || "");
    setSelectedColor(product.colors?.[0] || "");
  }

  function applyCoupon() {
    if (coupon.trim().toUpperCase() === "SHOP10" && subtotal > 0) {
      setCouponApplied(true);
      alert("Coupon applied! You saved 10%.");
    } else {
      setCouponApplied(false);
      alert("Invalid coupon. Try SHOP10.");
    }
  }

  function checkout() {
    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    if (!user || !localStorage.getItem("shopeaseToken")) {
      setCartOpen(false);
      setAuthView("login");
      alert("Please login before placing an order.");
      return;
    }

    setCartOpen(false);
    setCheckoutOpen(true);
  }

  // REAL ORDER API
  async function handlePlaceOrder(order) {
    if (placingOrder) return;

    const token = localStorage.getItem("shopeaseToken");

    if (!token) {
      alert("Your login session is missing. Please login again.");
      setCheckoutOpen(false);
      setAuthView("login");
      return;
    }

    setPlacingOrder(true);

    try {
      const payload = {
        customer: order.customer,
        items: order.items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          selectedSize: item.selectedSize || "",
          selectedColor: item.selectedColor || "",
        })),
        payment: order.customer.payment || order.payment || "Cash on Delivery",
        discount: order.discount,
      };

      const response = await fetch(ORDERS_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to place order");
      }

      alert(
        `Order placed successfully!\nOrder ID: ${data.orderId}\nTotal: ${formatPrice(data.total)}`
      );

      setCart([]);
      setCoupon("");
      setCouponApplied(false);
      setCheckoutOpen(false);

      await fetchProducts();

      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      console.error("ShopEase Order Error:", err);
      alert(err.message || "Unable to place order. Please try again.");
    } finally {
      setPlacingOrder(false);
    }
  }

  function selectCategory(category) {
    setActiveCategory(category);
    setWishlistOnly(false);
    setMobileMenu(false);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
    });
  }

  // ADMIN DASHBOARD
  if (user?.role === "admin") {
    return (
      <AdminDashboard
        user={user}
        onLogout={handleLogout}
      />
    );
  }

  // CHECKOUT
  if (checkoutOpen) {
    return (
      <Checkout
        cart={cart}
        couponApplied={couponApplied}
        onBack={() => {
          setCheckoutOpen(false);
          window.scrollTo({ top: 0, behavior: "auto" });
        }}
        onPlaceOrder={handlePlaceOrder}
        placingOrder={placingOrder}
      />
    );
  }

  return (
    <div className="app">

      <div className="announcement">
        FREE DELIVERY ON ORDERS ABOVE ₹999
        <span> | </span>
        USE CODE SHOP10 FOR 10% OFF
      </div>

      {/* NAVBAR */}
      <header className="navbar">
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle menu"
        >
          ☰
        </button>

        <a
          className="logo"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            goHome();
          }}
        >
          shop<span>ease.</span>
        </a>

        <nav className={`nav-links ${mobileMenu ? "show-menu" : ""}`}>
          <button onClick={goHome}>Home</button>
          <button onClick={() => selectCategory("Fashion")}>Fashion</button>
          <button onClick={() => selectCategory("Electronics")}>Electronics</button>
          <button onClick={() => selectCategory("Home")}>Home Living</button>
          <button onClick={() => selectCategory("Beauty")}>Beauty</button>
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-actions">
              <span>Hi, {user.name}</span>
              <button className="auth-nav-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <div className="user-actions">
              <button
                className="auth-nav-btn"
                onClick={() => setAuthView("login")}
              >
                Login
              </button>

              <button
                className="auth-nav-btn"
                onClick={() => setAuthView("register")}
              >
                Register
              </button>
            </div>
          )}

          <button
            className="icon-btn"
            onClick={() => {
              setWishlistOnly(!wishlistOnly);
              setActiveCategory("All Products");

              document.getElementById("products")?.scrollIntoView({
                behavior: "smooth",
              });
            }}
            title="Wishlist"
          >
            ♡ <span className="nav-count">{wishlist.length}</span>
          </button>

          <button
            className="icon-btn cart-nav"
            onClick={() => setCartOpen(true)}
            title="Shopping bag"
          >
            ♧ <span className="nav-count">{cartCount}</span>
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE EVERYDAY COLLECTION</p>

          <h1>
            Find your
            <br />
            <em>everyday</em> essentials.
          </h1>

          <p className="hero-description">
            Discover thoughtful picks for your lifestyle.
            From fashion to technology, everything you love in one place.
          </p>

          <button
            className="primary-btn"
            onClick={() => selectCategory("All Products")}
          >
            EXPLORE COLLECTION <span>↗</span>
          </button>

          <p className="hero-note">
            <span>✧</span> Thoughtfully selected for your everyday life.
          </p>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400"
            alt="ShopEase collection"
          />

          <div className="hero-image-label">
            <span>CURATED FOR YOU</span>
            <strong>Style meets everyday living.</strong>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="benefits">
        <div>
          <span>✧</span>
          <p><strong>Thoughtfully Selected</strong><small>Quality products</small></p>
        </div>
        <div>
          <span>♧</span>
          <p><strong>Secure Shopping</strong><small>Safe experience</small></p>
        </div>
        <div>
          <span>↗</span>
          <p><strong>Easy Returns</strong><small>Hassle-free support</small></p>
        </div>
        <div>
          <span>♡</span>
          <p><strong>Made for Everyday</strong><small>Something for everyone</small></p>
        </div>
      </section>

      {/* COLLECTIONS */}
      <section className="collections">
        <div className="section-heading">
          <div>
            <p className="eyebrow">EXPLORE SHOPEASE</p>
            <h2>Shop by category</h2>
          </div>

          <button
            className="text-link"
            onClick={() => selectCategory("All Products")}
          >
            View everything ↗
          </button>
        </div>

        <div className="category-grid">
          {Object.entries(categoryImages).map(([category, image]) => (
            <button
              className="category-card"
              key={category}
              onClick={() => selectCategory(category)}
            >
              <img src={image} alt={category} />
              <span>{category}</span>
              <b>↗</b>
            </button>
          ))}
        </div>
      </section>

      {/* EDITORIAL */}
      <section className="editorial">
        <div className="editorial-image">
          <img
            src="https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1000"
            alt="ShopEase store"
          />
        </div>

        <div className="editorial-content">
          <p className="eyebrow">A BETTER WAY TO SHOP</p>
          <h2>Good finds.<br /><em>Great everyday.</em></h2>

          <p>
            Explore a thoughtfully curated collection of products
            designed to make everyday life a little better.
          </p>

          <button
            className="primary-btn"
            onClick={() => selectCategory("All Products")}
          >
            DISCOVER MORE ↗
          </button>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              {wishlistOnly ? "YOUR SAVED COLLECTION" : "OUR COLLECTION"}
            </p>

            <h2>
              {wishlistOnly
                ? "Your wishlist"
                : activeCategory === "All Products"
                  ? "Explore our products"
                  : activeCategory}
            </h2>

            <p className="product-count">
              {loading
                ? "Loading products..."
                : error
                  ? error
                  : `${filteredProducts.length} products available`}
            </p>
          </div>
        </div>

        <div className="product-toolbar">
          <div className="search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search products, brands and categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        <div className="category-tabs">
          {categories.map((category) => (
            <button
              key={category}
              className={activeCategory === category ? "active" : ""}
              onClick={() => {
                setActiveCategory(category);
                setWishlistOnly(false);
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="empty-state">
            <h3>Loading products...</h3>
            <p>Please wait while we load our collection.</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <h3>Unable to load products</h3>
            <p>{error}</p>
            <button className="primary-btn" onClick={fetchProducts}>
              TRY AGAIN
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div
                  className="product-image"
                  onClick={() => openProduct(product)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") openProduct(product);
                  }}
                >
                  <img src={product.image} alt={product.name} loading="lazy" />

                  {product.tag && (
                    <span className="product-tag">{product.tag}</span>
                  )}

                  <button
                    className={`wishlist-btn ${
                      wishlist.includes(product.id) ? "liked" : ""
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label="Toggle wishlist"
                  >
                    {wishlist.includes(product.id) ? "♥" : "♡"}
                  </button>
                </div>

                <div className="product-info">
                  <p className="product-category">{product.category}</p>
                  <h3 onClick={() => openProduct(product)}>{product.name}</h3>

                  <div className="product-rating">
                    <span>★</span> {product.rating}
                  </div>

                  <div className="product-price">
                    <strong>{formatPrice(product.price)}</strong>
                    {product.oldPrice > 0 && (
                      <del>{formatPrice(product.oldPrice)}</del>
                    )}
                  </div>

                  <button
                    className="add-btn"
                    disabled={product.stock <= 0}
                    onClick={() => openProduct(product)}
                  >
                    {product.stock > 0 ? "VIEW PRODUCT" : "OUT OF STOCK"}
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span>⌕</span>
            <h3>No products found</h3>
            <p>Try another search or explore a different category.</p>
            <button className="primary-btn" onClick={goHome}>
              VIEW ALL PRODUCTS
            </button>
          </div>
        )}
      </section>

      {/* NEWSLETTER */}
      <section className="newsletter">
        <p className="eyebrow">STAY IN THE LOOP</p>
        <h2>A little something <em>good</em> in your inbox.</h2>
        <p>Get updates on new collections and exclusive offers.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thank you for subscribing to ShopEase!");
            e.target.reset();
          }}
        >
          <input
            type="email"
            placeholder="Enter your email address"
            required
          />
          <button type="submit">SUBSCRIBE ↗</button>
        </form>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a
              className="logo footer-logo"
              href="#"
              onClick={(e) => {
                e.preventDefault();
                goHome();
              }}
            >
              shop<span>ease.</span>
            </a>

            <p>
              Discover everyday essentials, thoughtful finds
              and products that make life better.
            </p>
          </div>

          <div>
            <h4>SHOP</h4>
            <button onClick={() => selectCategory("Fashion")}>Fashion</button>
            <button onClick={() => selectCategory("Electronics")}>Electronics</button>
            <button onClick={() => selectCategory("Home")}>Home & Living</button>
            <button onClick={() => selectCategory("Beauty")}>Beauty</button>
          </div>

          <div>
            <h4>HELP</h4>
            <p>Customer Support</p>
            <p>Shipping Information</p>
            <p>Returns & Refunds</p>
            <p>Privacy Policy</p>
          </div>

          <div>
            <h4>FOLLOW US</h4>
            <p>Instagram</p>
            <p>Facebook</p>
            <p>Pinterest</p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 ShopEase. All rights reserved.</p>
          <p>Thoughtfully selected. Made for everyday.</p>
        </div>
      </footer>

      {/* PRODUCT DETAILS MODAL */}
      {selectedProduct && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="product-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedProduct(null)}
            >
              ×
            </button>

            <div className="modal-image">
              <img src={selectedProduct.image} alt={selectedProduct.name} />
            </div>

            <div className="modal-details">
              <p className="eyebrow">{selectedProduct.category}</p>
              <h2>{selectedProduct.name}</h2>

              <div className="product-rating">
                ★ {selectedProduct.rating} / 5
              </div>

              <div className="product-price modal-price">
                <strong>{formatPrice(selectedProduct.price)}</strong>
                {selectedProduct.oldPrice > 0 && (
                  <del>{formatPrice(selectedProduct.oldPrice)}</del>
                )}
              </div>

              <p>{selectedProduct.description}</p>

              {selectedProduct.colors?.length > 0 && (
                <div className="variant-section">
                  <h4>Choose colour</h4>
                  <div className="variant-options">
                    {selectedProduct.colors.map((color) => (
                      <button
                        key={color}
                        className={selectedColor === color ? "selected" : ""}
                        onClick={() => setSelectedColor(color)}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {selectedProduct.sizes?.length > 0 && (
                <div className="variant-section">
                  <h4>Choose size / capacity</h4>
                  <div className="variant-options">
                    {selectedProduct.sizes.map((size) => (
                      <button
                        key={size}
                        className={selectedSize === size ? "selected" : ""}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="stock-info">
                {selectedProduct.stock > 0
                  ? `${selectedProduct.stock} items available`
                  : "Currently unavailable"}
              </p>

              <button
                className="primary-btn modal-add"
                disabled={selectedProduct.stock <= 0}
                onClick={() =>
                  addToCart(selectedProduct, selectedSize, selectedColor)
                }
              >
                ADD TO BAG — {formatPrice(selectedProduct.price)}
              </button>

              <p className="delivery-note">
                ✓ Secure shopping<br />
                ✓ Easy returns<br />
                ✓ Free delivery above ₹999
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() => setCartOpen(false)}
        >
          <aside
            className="cart-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="cart-header">
              <div>
                <p className="eyebrow">YOUR SELECTION</p>
                <h2>Shopping bag ({cartCount})</h2>
              </div>

              <button onClick={() => setCartOpen(false)}>×</button>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                <span>♧</span>
                <h3>Your bag is waiting.</h3>
                <p>Discover something you'll love.</p>

                <button
                  className="primary-btn"
                  onClick={() => setCartOpen(false)}
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div
                      className="cart-item"
                      key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                    >
                      <img src={item.image} alt={item.name} />

                      <div className="cart-item-info">
                        <h4>{item.name}</h4>
                        <p>{item.selectedColor} {item.selectedSize}</p>
                        <strong>{formatPrice(item.price)}</strong>

                        <div className="quantity-control">
                          <button
                            onClick={() =>
                              changeQuantity(
                                item.id,
                                item.selectedSize,
                                item.selectedColor,
                                -1
                              )
                            }
                          >
                            −
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            disabled={item.quantity >= item.stock}
                            onClick={() =>
                              changeQuantity(
                                item.id,
                                item.selectedSize,
                                item.selectedColor,
                                1
                              )
                            }
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        className="remove-item"
                        onClick={() =>
                          setCart((previous) =>
                            previous.filter(
                              (product) =>
                                !(
                                  product.id === item.id &&
                                  product.selectedSize === item.selectedSize &&
                                  product.selectedColor === item.selectedColor
                                )
                            )
                          )
                        }
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="coupon-area">
                  <input
                    placeholder="Enter coupon code (SHOP10)"
                    value={coupon}
                    onChange={(e) => {
                      setCoupon(e.target.value);
                      setCouponApplied(false);
                    }}
                  />

                  <button onClick={applyCoupon}>APPLY</button>
                </div>

                <div className="cart-summary">
                  <div>
                    <span>Subtotal</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  <div>
                    <span>Delivery</span>
                    <strong>
                      {delivery === 0 ? "FREE" : formatPrice(delivery)}
                    </strong>
                  </div>

                  {couponApplied && (
                    <div>
                      <span>Discount</span>
                      <strong>-{formatPrice(discount)}</strong>
                    </div>
                  )}

                  <div className="total-row">
                    <span>Total</span>
                    <strong>{formatPrice(grandTotal)}</strong>
                  </div>
                </div>

                <button className="checkout-btn" onClick={checkout}>
                  PROCEED TO CHECKOUT ↗
                </button>

                <p className="secure-note">
                  Secure checkout · Easy returns
                </p>
              </>
            )}
          </aside>
        </div>
      )}

      {/* LOGIN */}
      {authView === "login" && (
        <Login
          onLogin={handleLogin}
          onClose={() => setAuthView(null)}
          onSwitchToRegister={() => setAuthView("register")}
        />
      )}

      {/* REGISTER */}
      {authView === "register" && (
        <Register
          onRegister={handleRegister}
          onClose={() => setAuthView(null)}
          onSwitchToLogin={() => setAuthView("login")}
        />
      )}

      {/* FLOATING CART */}
      <button
        className="floating-cart"
        onClick={() => setCartOpen(true)}
        aria-label="Open shopping cart"
      >
        ♧ <span>{cartCount}</span>
      </button>

    </div>
  );
}

export default App;
