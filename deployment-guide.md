# ijaraNazorat - AHost Deployment Guide

## O'zbekcha yo'riqnoma

### 1. Hosting tayyorlash
- AHost panelida Node.js hosting rejasini tanlang
- PostgreSQL database yarating
- SSL sertifikati o'rnating

### 2. Environment variables
Quyidagi environment variables ni o'rnating:

```
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:port/database
SESSION_SECRET=your_random_secret_key_here
REPL_ID=your_app_id
ISSUER_URL=https://replit.com/oidc
REPLIT_DOMAINS=your-domain.com
```

### 3. Database migration
```bash
npm run db:push
```

### 4. Build va deployment
```bash
npm run build
npm start
```

### 5. Fayl tuzilmasi
- `server/` - Backend kod
- `client/` - Frontend kod  
- `shared/` - Umumiy schema
- `package.json` - Dependencies

### 6. Port konfiguratsiyasi
Default port: 5000
AHost panels orqali port ni o'zgartiring agar kerak bo'lsa.

### 7. SSL va domen
- AHost panelida SSL sertifikati faollashtiring
- Domeningizni hosting IP ga yo'naltiring

## Fayllar
Barcha loyiha fayllar ushbu papkada mavjud va upload qilishga tayyor.