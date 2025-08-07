# ijaraNazorat - AHost Deployment Instructions

## Qadamlar (Step-by-step)

### 1. AHost panelida tayyorgarlik
1. **Node.js Hosting** rejasini tanlang
2. **PostgreSQL Database** yarating va ma'lumotlarni saqlang
3. **Domain** ni hosting IP ga yo'naltiring

### 2. Environment Variables o'rnatish
AHost panelida quyidagi environment variables ni qo'shing:

```
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:port/database_name
SESSION_SECRET=xavfsiz_32_belgili_random_string
PORT=3000
```

**Muhim:** 
- `DATABASE_URL` ni AHost PostgreSQL ma'lumotlari bilan almashtiring
- `SESSION_SECRET` uchun xavfsiz 32+ belgili random string yarating
- `PORT` ni AHost tomonidan berilgan port bilan almashtiring

### 3. Fayllarni yuklash
Quyidagi fayllar va papkalarni AHost serverga yuklang:

**Asosiy fayllar:**
- `dist/` - Build qilingan fayllar
- `node_modules/` - Dependencies (yoki server da `npm install` qiling)
- `package.json` - Package configuration
- `drizzle.config.ts` - Database configuration
- `shared/` - Shared schema files

**Ixtiyoriy fayllar:**
- `server/` - Source code (backup uchun)
- `client/` - Source code (backup uchun)

### 4. Server da setup
SSH orqali yoki File Manager orqali:

```bash
# Dependencies o'rnatish
npm install --production

# Database migration
npm run db:push

# Application ishga tushirish
npm start
```

### 5. Database setup
1. AHost panelida PostgreSQL yarating
2. Database credentials ni Environment Variables ga qo'shing
3. `npm run db:push` orqali schema ni o'rnating

### 6. SSL va Domain
1. AHost panelida SSL sertifikati faollashtiring
2. Domain DNS settings da A record ni hosting IP ga yo'naltiring
3. CNAME yoki A record: `yourdomain.com -> hosting_ip`

### 7. Test qilish
- Browser da domeningizni oching
- Landing page ko'rinishini tekshiring
- Authentication ishlashini sinab ko'ring
- Dashboard va boshqa sahifalarni tekshiring

## Xatoliklarni bartaraf etish

### Database connection xatosi
- DATABASE_URL to'g'riligini tekshiring
- PostgreSQL server ishlayotganini tekshiring
- Firewall/Security Group settings ni tekshiring

### Port xatosi
- AHost panel da to'g'ri port ni o'rnating
- Environment variables da PORT ni tekshiring

### Static files yuklanmasligi
- `dist/public` papkasi to'g'ri yuklangani tekshiring
- Web server static files xizmat qilish uchun sozlangan bo'lishi kerak

## Fayl strukturasi
```
/
├── dist/
│   ├── index.js (compiled backend)
│   └── public/ (frontend static files)
├── package.json
├── drizzle.config.ts
└── shared/
    └── schema.ts
```

Server ishga tushganidan keyin domeningiz orqali ijaraNazorat saytiga kirishingiz mumkin!