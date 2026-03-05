require("dotenv").config();
const express = require("express");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ============================================
// WEBHOOK - LightFunnel يرسل هنا أوتوماتيك
// ============================================
app.post("/webhook/lightfunnel", (req, res) => {
  try {
    const data = req.body;
    console.log("📦 Nouvelle commande LightFunnel:", data);

    // LightFunnel كيرسل البيانات بهاد الشكل
    const order = {
      lightfunnel_id: data.id || data.order_id || null,
      date: new Date().toISOString().slice(0, 10),
      product: data.product_name || data.funnel_name || data.product || "Inconnu",
      full_name: data.contact?.full_name || data.full_name || data.name || "",
      phone: data.contact?.phone || data.phone || "",
      address: data.contact?.address || data.address || data.city || "",
      price: parseFloat(data.total_price || data.price || 0),
      confirmation: "EN COURS",
      shipping: "",
    };

    const stmt = db.prepare(`
      INSERT INTO orders (lightfunnel_id, date, product, full_name, phone, address, price, confirmation, shipping)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      order.lightfunnel_id,
      order.date,
      order.product,
      order.full_name,
      order.phone,
      order.address,
      order.price,
      order.confirmation,
      order.shipping
    );

    console.log("✅ Order sauvegardé, ID:", result.lastInsertRowid);
    res.status(200).json({ success: true, id: result.lastInsertRowid });

  } catch (err) {
    console.error("❌ Erreur webhook:", err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ============================================
// API - ORDERS
// ============================================

// Get all orders (avec filtres)
app.get("/api/orders", (req, res) => {
  const { date, product } = req.query;
  let query = "SELECT * FROM orders WHERE 1=1";
  const params = [];

  if (date) { query += " AND date = ?"; params.push(date); }
  if (product) { query += " AND product = ?"; params.push(product); }

  query += " ORDER BY created_at DESC";

  const orders = db.prepare(query).all(...params);
  res.json(orders);
});

// Add order manually
app.post("/api/orders", (req, res) => {
  const { date, product, full_name, phone, address, price, confirmation, shipping, comment } = req.body;

  const stmt = db.prepare(`
    INSERT INTO orders (date, product, full_name, phone, address, price, confirmation, shipping, comment)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    date || new Date().toISOString().slice(0, 10),
    product, full_name || "", phone || "", address || "",
    parseFloat(price || 0),
    confirmation || "EN COURS",
    shipping || "",
    comment || ""
  );

  res.json({ success: true, id: result.lastInsertRowid });
});

// Update order (confirmation / shipping)
app.patch("/api/orders/:id", (req, res) => {
  const { id } = req.params;
  const { confirmation, shipping, comment } = req.body;

  const fields = [];
  const params = [];

  if (confirmation !== undefined) { fields.push("confirmation = ?"); params.push(confirmation); }
  if (shipping !== undefined) { fields.push("shipping = ?"); params.push(shipping); }
  if (comment !== undefined) { fields.push("comment = ?"); params.push(comment); }

  if (fields.length === 0) return res.status(400).json({ error: "Rien à mettre à jour" });

  params.push(id);
  db.prepare(`UPDATE orders SET ${fields.join(", ")} WHERE id = ?`).run(...params);
  res.json({ success: true });
});

// Delete order
app.delete("/api/orders/:id", (req, res) => {
  db.prepare("DELETE FROM orders WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// ============================================
// API - STATS (pour le dashboard)
// ============================================
app.get("/api/stats", (req, res) => {
  const { date, product } = req.query;
  let where = "WHERE 1=1";
  const params = [];

  if (date) { where += " AND date = ?"; params.push(date); }
  if (product) { where += " AND product = ?"; params.push(product); }

  const total = db.prepare(`SELECT COUNT(*) as n FROM orders ${where}`).get(...params).n;
  const confirmed = db.prepare(`SELECT COUNT(*) as n FROM orders ${where} AND confirmation = 'CONF'`).get(...params).n;
  const delivered = db.prepare(`SELECT COUNT(*) as n FROM orders ${where} AND shipping = 'LIVRÉ'`).get(...params).n;
  const shipped = db.prepare(`SELECT COUNT(*) as n FROM orders ${where} AND shipping IN ('LIVRÉ','EXPÉDIÉ')`).get(...params).n;
  const revenue = db.prepare(`SELECT SUM(price) as s FROM orders ${where} AND shipping = 'LIVRÉ'`).get(...params).s || 0;

  // Par produit
  const byProduct = db.prepare(`
    SELECT 
      product,
      COUNT(*) as total,
      SUM(CASE WHEN confirmation='CONF' THEN 1 ELSE 0 END) as confirmed,
      SUM(CASE WHEN shipping='LIVRÉ' THEN 1 ELSE 0 END) as delivered,
      SUM(CASE WHEN shipping IN ('LIVRÉ','EXPÉDIÉ') THEN 1 ELSE 0 END) as shipped
    FROM orders ${where}
    GROUP BY product
  `).all(...params);

  // Dates disponibles
  const dates = db.prepare("SELECT DISTINCT date FROM orders ORDER BY date DESC").all().map(r => r.date);
  const products = db.prepare("SELECT DISTINCT product FROM orders ORDER BY product").all().map(r => r.product);

  res.json({
    total, confirmed, delivered, shipped, revenue,
    confRate: total ? Math.round((confirmed / total) * 100) : 0,
    delivRate: shipped ? Math.round((delivered / shipped) * 100) : 0,
    byProduct, dates, products
  });
});

// ============================================
// START
// ============================================
app.listen(PORT, () => {
  console.log(`🚀 CODtrack Backend running on port ${PORT}`);
  console.log(`📡 Webhook URL: http://localhost:${PORT}/webhook/lightfunnel`);
});
