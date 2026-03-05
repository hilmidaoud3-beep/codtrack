import { useState, useEffect, useCallback } from "react";

// 👇 بدل هاد URL بـ URL ديال Railway ديالك
const API_URL = "http://localhost:3001";

const CONFIRMATION_STATUSES = ["EN COURS", "CONF", "ANNULE", "FAUX", "DOUBLON", "RAPPEL"];
const SHIPPING_STATUSES = ["", "EXPÉDIÉ", "LIVRÉ", "ANNULE", "REPORTÉ", "REFUSE", "RAPPEL"];

const CONF_COLORS = {
  "CONF": "#00e5a0", "ANNULE": "#ff4d6d", "FAUX": "#ff9f43",
  "EN COURS": "#54a0ff", "DOUBLON": "#f368e0", "RAPPEL": "#feca57",
};
const SHIP_COLORS = {
  "LIVRÉ": "#00e5a0", "EXPÉDIÉ": "#54a0ff", "ANNULE": "#ff4d6d",
  "REPORTÉ": "#feca57", "REFUSE": "#ff9f43", "RAPPEL": "#c8d6e5",
};

function Badge({ label, color }) {
  if (!label) return <span style={{ color: "#2a3f54" }}>—</span>;
  return (
    <span style={{
      background: color + "22", color, border: `1px solid ${color}44`,
      borderRadius: 6, padding: "2px 10px", fontSize: 12, fontWeight: 700,
    }}>{label}</span>
  );
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{ background: "#0f1923", border: "1px solid #1e2d3d", borderRadius: 16, padding: "20px 24px", flex: 1, minWidth: 140 }}>
      <div style={{ color: "#5a7a94", fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
      <div style={{ color: accent || "#fff", fontSize: 30, fontWeight: 800 }}>{value}</div>
      {sub && <div style={{ color: "#5a7a94", fontSize: 12, marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

function RateBar({ label, value, color }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ color: "#8faec4", fontSize: 13 }}>{label}</span>
        <span style={{ color, fontWeight: 700, fontSize: 13 }}>{value}%</span>
      </div>
      <div style={{ background: "#1e2d3d", borderRadius: 99, height: 6 }}>
        <div style={{ width: `${value}%`, background: color, borderRadius: 99, height: "100%", transition: "width 0.6s" }} />
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [dates, setDates] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedDate, setSelectedDate] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState("all");
  const [loading, setLoading] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    product: "", full_name: "", phone: "", address: "",
    price: "", confirmation: "EN COURS", shipping: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDate !== "all") params.append("date", selectedDate);
      if (selectedProduct !== "all") params.append("product", selectedProduct);

      const [ordersRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/api/orders?${params}`),
        fetch(`${API_URL}/api/stats?${params}`),
      ]);

      const ordersData = await ordersRes.json();
      const statsData = await statsRes.json();

      setOrders(ordersData);
      setStats(statsData);
      setDates(statsData.dates || []);
      setProducts(statsData.products || []);
    } catch (err) {
      console.error("Erreur fetch:", err);
    }
    setLoading(false);
  }, [selectedDate, selectedProduct]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-refresh كل 30 ثانية
  useEffect(() => {
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleAdd = async () => {
    if (!form.product) return;
    await fetch(`${API_URL}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, price: parseFloat(form.price) || 0 }),
    });
    setForm(f => ({ ...f, product: "", full_name: "", phone: "", address: "", price: "" }));
    fetchData();
    setView("orders");
  };

  const handleUpdate = async (id, field, value) => {
    await fetch(`${API_URL}/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    fetchData();
  };

  const handleDelete = async (id) => {
    await fetch(`${API_URL}/api/orders/${id}`, { method: "DELETE" });
    fetchData();
  };

  const navItems = [
    { key: "dashboard", label: "📊 Dashboard" },
    { key: "orders", label: "📦 Orders" },
    { key: "add", label: "➕ Ajouter" },
    { key: "webhook", label: "🔗 Webhook" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#080f17", color: "#e0eaf4", fontFamily: "'DM Mono', monospace" }}>
      {/* Navbar */}
      <div style={{ background: "#0b1520", borderBottom: "1px solid #1e2d3d", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #00e5a0, #0099ff)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 16, color: "#080f17" }}>D</div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#fff" }}>COD<span style={{ color: "#00e5a0" }}>track</span></span>
        </div>
        <nav style={{ display: "flex", gap: 4 }}>
          {navItems.map(n => (
            <button key={n.key} onClick={() => setView(n.key)} style={{
              background: view === n.key ? "#00e5a022" : "transparent",
              border: view === n.key ? "1px solid #00e5a044" : "1px solid transparent",
              color: view === n.key ? "#00e5a0" : "#5a7a94",
              padding: "6px 18px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "inherit",
            }}>{n.label}</button>
          ))}
        </nav>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {loading && <span style={{ color: "#54a0ff", fontSize: 12 }}>⟳ sync...</span>}
          <button onClick={fetchData} style={{ background: "#1e2d3d", border: "none", color: "#8faec4", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>🔄 Refresh</button>
        </div>
      </div>

      <div style={{ padding: 32 }}>
        {/* Filters */}
        <div style={{ display: "flex", gap: 12, marginBottom: 28, flexWrap: "wrap" }}>
          <select value={selectedDate} onChange={e => setSelectedDate(e.target.value)} style={{ background: "#0f1923", border: "1px solid #1e2d3d", color: "#e0eaf4", padding: "8px 16px", borderRadius: 10, fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
            <option value="all">📅 Tous les jours</option>
            {dates.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)} style={{ background: "#0f1923", border: "1px solid #1e2d3d", color: "#e0eaf4", padding: "8px 16px", borderRadius: 10, fontSize: 13, fontFamily: "inherit", cursor: "pointer" }}>
            <option value="all">📦 Tous les produits</option>
            {products.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        {/* DASHBOARD */}
        {view === "dashboard" && stats && (
          <div>
            <div style={{ display: "flex", gap: 16, marginBottom: 28, flexWrap: "wrap" }}>
              <StatCard label="Total Orders" value={stats.total} />
              <StatCard label="Confirmation Rate" value={`${stats.confRate}%`} accent={stats.confRate >= 60 ? "#00e5a0" : "#ff4d6d"} sub={`${stats.confirmed} confirmés`} />
              <StatCard label="Delivery Rate" value={`${stats.delivRate}%`} accent={stats.delivRate >= 70 ? "#00e5a0" : "#ff9f43"} sub={`${stats.delivered} livrés`} />
              <StatCard label="Revenue" value={`${stats.revenue} MAD`} accent="#feca57" sub="livraisons payées" />
            </div>

            <div style={{ background: "#0f1923", border: "1px solid #1e2d3d", borderRadius: 16, padding: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fff", marginBottom: 20 }}>📦 PAR PRODUIT</div>
              {(stats.byProduct || []).map(p => (
                <div key={p.product} style={{ marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid #1e2d3d" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                    <span style={{ color: "#fff", fontWeight: 700 }}>{p.product}</span>
                    <span style={{ color: "#5a7a94", fontSize: 12 }}>{p.total} orders · {p.delivered} livrés</span>
                  </div>
                  <RateBar label="Confirmation Rate" value={p.total ? Math.round(p.confirmed / p.total * 100) : 0} color={p.total && p.confirmed / p.total >= 0.6 ? "#00e5a0" : "#ff4d6d"} />
                  <RateBar label="Delivery Rate" value={p.shipped ? Math.round(p.delivered / p.shipped * 100) : 0} color={p.shipped && p.delivered / p.shipped >= 0.7 ? "#00e5a0" : "#ff9f43"} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {view === "orders" && (
          <div style={{ background: "#0f1923", border: "1px solid #1e2d3d", borderRadius: 16, overflow: "hidden" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid #1e2d3d", display: "flex", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 700, color: "#fff" }}>📋 {orders.length} Orders</span>
              <button onClick={() => setView("add")} style={{ background: "#00e5a0", color: "#080f17", border: "none", borderRadius: 8, padding: "8px 18px", fontWeight: 800, fontSize: 13, cursor: "pointer", fontFamily: "inherit" }}>+ Ajouter</button>
            </div>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ background: "#080f17" }}>
                    {["Date", "Produit", "Nom", "Téléphone", "Confirmation", "Shipping", "Prix", ""].map(h => (
                      <th key={h} style={{ padding: "12px 16px", textAlign: "left", color: "#5a7a94", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o, i) => (
                    <tr key={o.id} style={{ borderTop: "1px solid #1e2d3d", background: i % 2 === 0 ? "transparent" : "#0b1520" }}>
                      <td style={{ padding: "10px 16px", color: "#8faec4", fontSize: 12 }}>{o.date}</td>
                      <td style={{ padding: "10px 16px", color: "#fff", fontWeight: 600, fontSize: 13 }}>{o.product}</td>
                      <td style={{ padding: "10px 16px", color: "#e0eaf4", fontSize: 13 }}>{o.full_name || "—"}</td>
                      <td style={{ padding: "10px 16px", color: "#8faec4", fontSize: 12 }}>{o.phone || "—"}</td>
                      <td style={{ padding: "10px 16px" }}>
                        {editingOrder === o.id ? (
                          <select defaultValue={o.confirmation} onChange={e => { handleUpdate(o.id, "confirmation", e.target.value); setEditingOrder(null); }}
                            style={{ background: "#080f17", border: "1px solid #1e2d3d", color: "#e0eaf4", borderRadius: 6, padding: "4px 8px", fontSize: 12, fontFamily: "inherit" }}>
                            {CONFIRMATION_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        ) : (
                          <span onClick={() => setEditingOrder(o.id)} style={{ cursor: "pointer" }}>
                            <Badge label={o.confirmation} color={CONF_COLORS[o.confirmation] || "#8faec4"} />
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "10px 16px" }}>
                        <select defaultValue={o.shipping} onChange={e => handleUpdate(o.id, "shipping", e.target.value)}
                          style={{ background: "#080f17", border: "1px solid #1e2d3d", color: SHIP_COLORS[o.shipping] || "#8faec4", borderRadius: 6, padding: "4px 8px", fontSize: 12, fontFamily: "inherit" }}>
                          {SHIPPING_STATUSES.map(s => <option key={s} value={s}>{s || "— Aucun"}</option>)}
                        </select>
                      </td>
                      <td style={{ padding: "10px 16px", color: "#feca57", fontWeight: 700 }}>{o.price} MAD</td>
                      <td style={{ padding: "10px 16px" }}>
                        <button onClick={() => handleDelete(o.id)} style={{ background: "transparent", border: "none", color: "#ff4d6d", cursor: "pointer", fontSize: 16 }}>🗑</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ADD ORDER */}
        {view === "add" && (
          <div style={{ maxWidth: 520 }}>
            <div style={{ background: "#0f1923", border: "1px solid #1e2d3d", borderRadius: 16, padding: 32 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 28 }}>➕ Nouvel Order Manuel</div>
              {[
                { label: "Date", key: "date", type: "date" },
                { label: "Produit", key: "product", type: "text", placeholder: "ex: ta7amil tiktok" },
                { label: "Nom complet", key: "full_name", type: "text", placeholder: "Fatima..." },
                { label: "Téléphone", key: "phone", type: "text", placeholder: "06..." },
                { label: "Ville / Adresse", key: "address", type: "text", placeholder: "Casablanca..." },
                { label: "Prix (MAD)", key: "price", type: "number", placeholder: "200" },
              ].map(f => (
                <div key={f.key} style={{ marginBottom: 16 }}>
                  <label style={{ display: "block", color: "#5a7a94", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 6 }}>{f.label}</label>
                  <input type={f.type} value={form[f.key]} placeholder={f.placeholder}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    style={{ width: "100%", background: "#080f17", border: "1px solid #1e2d3d", borderRadius: 10, padding: "10px 14px", color: "#e0eaf4", fontSize: 14, fontFamily: "inherit", boxSizing: "border-box" }}
                  />
                </div>
              ))}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", color: "#5a7a94", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>Confirmation</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {CONFIRMATION_STATUSES.map(s => (
                    <button key={s} onClick={() => setForm(f => ({ ...f, confirmation: s }))} style={{
                      background: form.confirmation === s ? (CONF_COLORS[s] + "33") : "#080f17",
                      border: `1px solid ${form.confirmation === s ? CONF_COLORS[s] : "#1e2d3d"}`,
                      color: form.confirmation === s ? CONF_COLORS[s] : "#5a7a94",
                      padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "inherit"
                    }}>{s}</button>
                  ))}
                </div>
              </div>
              <button onClick={handleAdd} style={{ width: "100%", background: "#00e5a0", color: "#080f17", border: "none", borderRadius: 12, padding: 14, fontWeight: 900, fontSize: 16, cursor: "pointer", fontFamily: "inherit", marginTop: 12 }}>
                ✅ Ajouter l'order
              </button>
            </div>
          </div>
        )}

        {/* WEBHOOK INFO */}
        {view === "webhook" && (
          <div style={{ maxWidth: 600 }}>
            <div style={{ background: "#0f1923", border: "1px solid #1e2d3d", borderRadius: 16, padding: 32 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 8 }}>🔗 LightFunnel Webhook</div>
              <div style={{ color: "#5a7a94", fontSize: 14, marginBottom: 28 }}>كيفاش تربط LightFunnel بـ CODtrack أوتوماتيك</div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ color: "#00e5a0", fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>① Webhook URL ديالك</div>
                <div style={{ background: "#080f17", border: "1px solid #00e5a044", borderRadius: 10, padding: "14px 18px", color: "#00e5a0", fontSize: 14, fontWeight: 700, wordBreak: "break-all" }}>
                  https://YOUR-RAILWAY-URL.railway.app/webhook/lightfunnel
                </div>
                <div style={{ color: "#5a7a94", fontSize: 12, marginTop: 8 }}>⚠️ بدل YOUR-RAILWAY-URL بـ URL ديال Railway ديالك بعد deploy</div>
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ color: "#54a0ff", fontSize: 12, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 }}>② خطوات الربط</div>
                {[
                  "مشي لـ LightFunnel → Funnel ديالك → Settings",
                  'دور على خانة "Webhook" أو "Intégrations"',
                  "حط Webhook URL ديالك فوق",
                  "Save - من دابا كل commande تجي أوتوماتيك! ✅",
                ].map((step, i) => (
                  <div key={i} style={{ display: "flex", gap: 12, marginBottom: 12, alignItems: "flex-start" }}>
                    <div style={{ width: 24, height: 24, background: "#54a0ff22", border: "1px solid #54a0ff44", borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", color: "#54a0ff", fontSize: 12, fontWeight: 800, flexShrink: 0 }}>{i + 1}</div>
                    <span style={{ color: "#e0eaf4", fontSize: 14, lineHeight: 1.6 }}>{step}</span>
                  </div>
                ))}
              </div>

              <div style={{ background: "#feca5711", border: "1px solid #feca5733", borderRadius: 12, padding: 16 }}>
                <div style={{ color: "#feca57", fontWeight: 700, fontSize: 13, marginBottom: 6 }}>📦 البيانات اللي كتجي أوتوماتيك</div>
                <div style={{ color: "#8faec4", fontSize: 13, lineHeight: 1.8 }}>
                  ✅ اسم الزبون · تيليفون · عنوان · produit · prix<br />
                  ✏️ Confirmation + Shipping = كتبدلهم يدوي فالـ Dashboard
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
