# 🚀 CODtrack - Guide Deploy على Railway

## الخطوات من A إلى Z

### 1️⃣ حمل الأدوات
- [Node.js](https://nodejs.org) - حمله وتبتيه
- [Git](https://git-scm.com) - حمله وتبتيه
- [Railway account](https://railway.app) - سجل مجاناً

### 2️⃣ حضر المشروع على جهازك
```bash
# افتح terminal وكتب:
cd codtrack/backend
npm install
node server.js
# غادي تشوف: 🚀 CODtrack Backend running on port 3001
```

### 3️⃣ Deploy على Railway
```bash
# في terminal:
npm install -g @railway/cli
railway login
railway init
railway up
```

### 4️⃣ حصل على Webhook URL
بعد deploy، Railway غادي يعطيك URL بهاد الشكل:
```
https://codtrack-backend-production.railway.app
```

**Webhook URL ديالك:**
```
https://codtrack-backend-production.railway.app/webhook/lightfunnel
```

### 5️⃣ ربط LightFunnel
1. مشي لـ LightFunnel → Funnel ديالك → Settings
2. دور على "Webhook" أو "Intégrations"
3. حط Webhook URL فوق
4. Save ✅

### 6️⃣ Deploy Frontend (Vercel - مجاني)
```bash
cd ../frontend
npm install
npm run build
npx vercel --prod
```

⚠️ لا تنسى تبدل API_URL في App.jsx بـ URL ديال Railway

---

## 🔄 كيفاش كيخدم

```
زبون كيشري f LightFunnel
    ↓ أوتوماتيك
POST /webhook/lightfunnel
    ↓ يحفظ f database
Dashboard كيعرض les commandes
    ↓ نتا
تبدل Confirmation + Shipping يدوي
```

## 📡 API Endpoints

| Method | URL | Description |
|--------|-----|-------------|
| POST | /webhook/lightfunnel | LightFunnel webhook |
| GET | /api/orders | كل les commandes |
| POST | /api/orders | زيد commande يدوي |
| PATCH | /api/orders/:id | بدل confirmation/shipping |
| DELETE | /api/orders/:id | حذف commande |
| GET | /api/stats | stats + rates |
