# ijaraNazorat - Simplified AHost Deployment

## Qisqa yo'l: Faqat 4 ta fayl kerak!

### 1. AHost serveringizda yangi papka yarating:
```bash
mkdir ijaraNazorat
cd ijaraNazorat
```

### 2. package.json yarating (Replit dan package-production.json ni copy qiling)

### 3. Frontend uchun public papka yarating:
```bash
mkdir public
mkdir public/assets
```

### 4. Backend fayli index.js (Replit dan dist/index.js ni copy qiling)

### 5. Database config: drizzle.config.ts

### 6. Dependencies o'rnating:
```bash
npm install
```

### 7. Environment variables (AHost panelida):
```
NODE_ENV=production
DATABASE_URL=postgresql://user:pass@host:port/db
SESSION_SECRET=32_belgili_random_string
PORT=3000
```

### 8. Database setup:
```bash
npm run db:push
```

### 9. Start:
```bash
npm start
```

## Alternative: Replit URL berish

Agar fayl yuklab olish muammo bo'lsa, men sizga ushbu Replit URL ini berishim mumkin va siz u yerdan kodlarni ko'rishingiz mumkin.