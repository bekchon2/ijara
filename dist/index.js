var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  insertNotificationSchema: () => insertNotificationSchema,
  insertPaymentSchema: () => insertPaymentSchema,
  insertPropertySchema: () => insertPropertySchema,
  insertTenantSchema: () => insertTenantSchema,
  insertUserSchema: () => insertUserSchema,
  notificationRelations: () => notificationRelations,
  notifications: () => notifications,
  paymentRelations: () => paymentRelations,
  payments: () => payments,
  properties: () => properties,
  propertyRelations: () => propertyRelations,
  sessions: () => sessions,
  tenantRelations: () => tenantRelations,
  tenants: () => tenants,
  userRelations: () => userRelations,
  users: () => users
});
import { sql } from "drizzle-orm";
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  uuid
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
var sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull()
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);
var users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  phoneNumber: varchar("phone_number"),
  language: varchar("language", { length: 2 }).default("uz"),
  // 'uz' or 'ru'
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var properties = pgTable("properties", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  address: text("address").notNull(),
  squareMeters: integer("square_meters").notNull(),
  roomCount: integer("room_count").notNull(),
  rentPrice: decimal("rent_price", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var tenants = pgTable("tenants", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  propertyId: uuid("property_id").references(() => properties.id, { onDelete: "cascade" }).notNull(),
  firstName: varchar("first_name").notNull(),
  lastName: varchar("last_name").notNull(),
  middleName: varchar("middle_name"),
  passportNumber: varchar("passport_number", { length: 9 }).notNull(),
  // 2 letters + 7 numbers
  phoneNumber: varchar("phone_number"),
  rentAmount: decimal("rent_amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var payments = pgTable("payments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  tenantId: uuid("tenant_id").references(() => tenants.id, { onDelete: "cascade" }).notNull(),
  propertyId: uuid("property_id").references(() => properties.id, { onDelete: "cascade" }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  paidAmount: decimal("paid_amount", { precision: 10, scale: 2 }).default("0").notNull(),
  currency: varchar("currency", { length: 3 }).default("USD").notNull(),
  status: varchar("status").notNull(),
  // 'paid', 'unpaid', 'partial'
  dueDate: timestamp("due_date").notNull(),
  paidDate: timestamp("paid_date"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  tenantId: uuid("tenant_id").references(() => tenants.id, { onDelete: "cascade" }),
  propertyId: uuid("property_id").references(() => properties.id, { onDelete: "cascade" }),
  type: varchar("type").notNull(),
  // 'payment_due', 'payment_overdue', 'lease_expiring', etc.
  title: varchar("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  isConfirmed: boolean("is_confirmed").default(false).notNull(),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var userRelations = relations(users, ({ many }) => ({
  properties: many(properties),
  tenants: many(tenants),
  payments: many(payments),
  notifications: many(notifications)
}));
var propertyRelations = relations(properties, ({ one, many }) => ({
  user: one(users, { fields: [properties.userId], references: [users.id] }),
  tenants: many(tenants),
  payments: many(payments),
  notifications: many(notifications)
}));
var tenantRelations = relations(tenants, ({ one, many }) => ({
  user: one(users, { fields: [tenants.userId], references: [users.id] }),
  property: one(properties, { fields: [tenants.propertyId], references: [properties.id] }),
  payments: many(payments),
  notifications: many(notifications)
}));
var paymentRelations = relations(payments, ({ one }) => ({
  user: one(users, { fields: [payments.userId], references: [users.id] }),
  tenant: one(tenants, { fields: [payments.tenantId], references: [tenants.id] }),
  property: one(properties, { fields: [payments.propertyId], references: [properties.id] })
}));
var notificationRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
  tenant: one(tenants, { fields: [notifications.tenantId], references: [tenants.id] }),
  property: one(properties, { fields: [notifications.propertyId], references: [properties.id] })
}));
var insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
});
var insertTenantSchema = createInsertSchema(tenants).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
});
var insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
});
var insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  userId: true,
  createdAt: true,
  updatedAt: true
});

// server/db.ts
import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?"
  );
}
var pool = new Pool({ connectionString: process.env.DATABASE_URL });
var db = drizzle({ client: pool, schema: schema_exports });

// server/storage.ts
import { eq, and, desc, or, gte, lte, count, sum } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  async getUser(id) {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  async upsertUser(userData) {
    const [user] = await db.insert(users).values(userData).onConflictDoUpdate({
      target: users.id,
      set: {
        ...userData,
        updatedAt: /* @__PURE__ */ new Date()
      }
    }).returning();
    return user;
  }
  // Property operations
  async createProperty(userId, property) {
    const [newProperty] = await db.insert(properties).values({ ...property, userId }).returning();
    return newProperty;
  }
  async getProperties(userId) {
    return await db.select().from(properties).where(and(eq(properties.userId, userId), eq(properties.isActive, true))).orderBy(desc(properties.createdAt));
  }
  async getProperty(userId, propertyId) {
    const [property] = await db.select().from(properties).where(and(eq(properties.id, propertyId), eq(properties.userId, userId)));
    return property;
  }
  async updateProperty(userId, propertyId, property) {
    const [updatedProperty] = await db.update(properties).set({ ...property, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(properties.id, propertyId), eq(properties.userId, userId))).returning();
    return updatedProperty;
  }
  async deleteProperty(userId, propertyId) {
    const result = await db.update(properties).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(properties.id, propertyId), eq(properties.userId, userId)));
    return result.rowCount > 0;
  }
  // Tenant operations
  async createTenant(userId, tenant) {
    const [newTenant] = await db.insert(tenants).values({ ...tenant, userId }).returning();
    return newTenant;
  }
  async getTenants(userId) {
    return await db.select({
      id: tenants.id,
      userId: tenants.userId,
      propertyId: tenants.propertyId,
      firstName: tenants.firstName,
      lastName: tenants.lastName,
      middleName: tenants.middleName,
      passportNumber: tenants.passportNumber,
      phoneNumber: tenants.phoneNumber,
      rentAmount: tenants.rentAmount,
      currency: tenants.currency,
      startDate: tenants.startDate,
      endDate: tenants.endDate,
      isActive: tenants.isActive,
      createdAt: tenants.createdAt,
      updatedAt: tenants.updatedAt,
      property: properties
    }).from(tenants).innerJoin(properties, eq(tenants.propertyId, properties.id)).where(and(eq(tenants.userId, userId), eq(tenants.isActive, true))).orderBy(desc(tenants.createdAt));
  }
  async getTenant(userId, tenantId) {
    const [tenant] = await db.select({
      id: tenants.id,
      userId: tenants.userId,
      propertyId: tenants.propertyId,
      firstName: tenants.firstName,
      lastName: tenants.lastName,
      middleName: tenants.middleName,
      passportNumber: tenants.passportNumber,
      phoneNumber: tenants.phoneNumber,
      rentAmount: tenants.rentAmount,
      currency: tenants.currency,
      startDate: tenants.startDate,
      endDate: tenants.endDate,
      isActive: tenants.isActive,
      createdAt: tenants.createdAt,
      updatedAt: tenants.updatedAt,
      property: properties
    }).from(tenants).innerJoin(properties, eq(tenants.propertyId, properties.id)).where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)));
    return tenant;
  }
  async updateTenant(userId, tenantId, tenant) {
    const [updatedTenant] = await db.update(tenants).set({ ...tenant, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId))).returning();
    return updatedTenant;
  }
  async deleteTenant(userId, tenantId) {
    const result = await db.update(tenants).set({ isActive: false, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)));
    return result.rowCount > 0;
  }
  // Payment operations
  async createPayment(userId, payment) {
    const [newPayment] = await db.insert(payments).values({ ...payment, userId }).returning();
    return newPayment;
  }
  async getPayments(userId) {
    return await db.select({
      id: payments.id,
      userId: payments.userId,
      tenantId: payments.tenantId,
      propertyId: payments.propertyId,
      amount: payments.amount,
      paidAmount: payments.paidAmount,
      currency: payments.currency,
      status: payments.status,
      dueDate: payments.dueDate,
      paidDate: payments.paidDate,
      notes: payments.notes,
      createdAt: payments.createdAt,
      updatedAt: payments.updatedAt,
      tenant: {
        id: tenants.id,
        userId: tenants.userId,
        propertyId: tenants.propertyId,
        firstName: tenants.firstName,
        lastName: tenants.lastName,
        middleName: tenants.middleName,
        passportNumber: tenants.passportNumber,
        phoneNumber: tenants.phoneNumber,
        rentAmount: tenants.rentAmount,
        currency: tenants.currency,
        startDate: tenants.startDate,
        endDate: tenants.endDate,
        isActive: tenants.isActive,
        createdAt: tenants.createdAt,
        updatedAt: tenants.updatedAt,
        property: properties
      }
    }).from(payments).innerJoin(tenants, eq(payments.tenantId, tenants.id)).innerJoin(properties, eq(payments.propertyId, properties.id)).where(eq(payments.userId, userId)).orderBy(desc(payments.dueDate));
  }
  async getPayment(userId, paymentId) {
    const [payment] = await db.select().from(payments).where(and(eq(payments.id, paymentId), eq(payments.userId, userId)));
    return payment;
  }
  async updatePayment(userId, paymentId, payment) {
    const [updatedPayment] = await db.update(payments).set({ ...payment, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(payments.id, paymentId), eq(payments.userId, userId))).returning();
    return updatedPayment;
  }
  // Notification operations
  async createNotification(userId, notification) {
    const [newNotification] = await db.insert(notifications).values({ ...notification, userId }).returning();
    return newNotification;
  }
  async getNotifications(userId) {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }
  async markNotificationAsRead(userId, notificationId) {
    const result = await db.update(notifications).set({ isRead: true, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
    return result.rowCount > 0;
  }
  async markNotificationAsConfirmed(userId, notificationId) {
    const result = await db.update(notifications).set({ isConfirmed: true, updatedAt: /* @__PURE__ */ new Date() }).where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
    return result.rowCount > 0;
  }
  // Dashboard statistics
  async getDashboardStats(userId) {
    const now = /* @__PURE__ */ new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    const [propertyCount] = await db.select({ count: count() }).from(properties).where(and(eq(properties.userId, userId), eq(properties.isActive, true)));
    const [tenantCount] = await db.select({ count: count() }).from(tenants).where(and(eq(tenants.userId, userId), eq(tenants.isActive, true)));
    const [revenueResult] = await db.select({ revenue: sum(payments.paidAmount) }).from(payments).where(
      and(
        eq(payments.userId, userId),
        eq(payments.status, "paid"),
        gte(payments.paidDate, startOfMonth),
        lte(payments.paidDate, endOfMonth)
      )
    );
    const [pendingCount] = await db.select({ count: count() }).from(payments).where(
      and(
        eq(payments.userId, userId),
        or(eq(payments.status, "unpaid"), eq(payments.status, "partial")),
        gte(payments.dueDate, now)
      )
    );
    const [paidCount] = await db.select({ count: count() }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "paid")));
    const [unpaidCount] = await db.select({ count: count() }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "unpaid")));
    const [partialCount] = await db.select({ count: count() }).from(payments).where(and(eq(payments.userId, userId), eq(payments.status, "partial")));
    return {
      totalProperties: propertyCount.count || 0,
      totalTenants: tenantCount.count || 0,
      monthlyRevenue: Number(revenueResult.revenue) || 0,
      pendingPayments: pendingCount.count || 0,
      paymentStats: {
        paid: paidCount.count || 0,
        unpaid: unpaidCount.count || 0,
        partial: partialCount.count || 0
      }
    };
  }
};
var storage = new DatabaseStorage();

// server/replitAuth.ts
import * as client from "openid-client";
import { Strategy } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}
var getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID
    );
  },
  { maxAge: 3600 * 1e3 }
);
function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1e3;
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions"
  });
  return session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      maxAge: sessionTtl
    }
  });
}
function updateUserSession(user, tokens) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}
async function upsertUser(claims) {
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"]
  });
}
async function setupAuth(app2) {
  app2.set("trust proxy", 1);
  app2.use(getSession());
  app2.use(passport.initialize());
  app2.use(passport.session());
  const config = await getOidcConfig();
  const verify = async (tokens, verified) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };
  for (const domain of process.env.REPLIT_DOMAINS.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`
      },
      verify
    );
    passport.use(strategy);
  }
  passport.serializeUser((user, cb) => cb(null, user));
  passport.deserializeUser((user, cb) => cb(null, user));
  app2.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"]
    })(req, res, next);
  });
  app2.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/",
      failureRedirect: "/api/login"
    })(req, res, next);
  });
  app2.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID,
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`
        }).href
      );
    });
  });
}
var isAuthenticated = async (req, res, next) => {
  const user = req.user;
  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1e3);
  if (now <= user.expires_at) {
    return next();
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};

// server/routes.ts
import { z } from "zod";
async function registerRoutes(app2) {
  await setupAuth(app2);
  app2.get("/api/auth/user", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
  app2.get("/api/dashboard/stats", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getDashboardStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard statistics" });
    }
  });
  app2.post("/api/properties", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPropertySchema.parse(req.body);
      const property = await storage.createProperty(userId, validatedData);
      res.json(property);
    } catch (error) {
      console.error("Error creating property:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create property" });
      }
    }
  });
  app2.get("/api/properties", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const properties2 = await storage.getProperties(userId);
      res.json(properties2);
    } catch (error) {
      console.error("Error fetching properties:", error);
      res.status(500).json({ message: "Failed to fetch properties" });
    }
  });
  app2.get("/api/properties/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const property = await storage.getProperty(userId, req.params.id);
      if (!property) {
        res.status(404).json({ message: "Property not found" });
        return;
      }
      res.json(property);
    } catch (error) {
      console.error("Error fetching property:", error);
      res.status(500).json({ message: "Failed to fetch property" });
    }
  });
  app2.put("/api/properties/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPropertySchema.partial().parse(req.body);
      const property = await storage.updateProperty(userId, req.params.id, validatedData);
      if (!property) {
        res.status(404).json({ message: "Property not found" });
        return;
      }
      res.json(property);
    } catch (error) {
      console.error("Error updating property:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update property" });
      }
    }
  });
  app2.delete("/api/properties/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await storage.deleteProperty(userId, req.params.id);
      if (!success) {
        res.status(404).json({ message: "Property not found" });
        return;
      }
      res.json({ message: "Property deleted successfully" });
    } catch (error) {
      console.error("Error deleting property:", error);
      res.status(500).json({ message: "Failed to delete property" });
    }
  });
  app2.post("/api/tenants", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertTenantSchema.parse(req.body);
      const tenant = await storage.createTenant(userId, validatedData);
      res.json(tenant);
    } catch (error) {
      console.error("Error creating tenant:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create tenant" });
      }
    }
  });
  app2.get("/api/tenants", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const tenants2 = await storage.getTenants(userId);
      res.json(tenants2);
    } catch (error) {
      console.error("Error fetching tenants:", error);
      res.status(500).json({ message: "Failed to fetch tenants" });
    }
  });
  app2.get("/api/tenants/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const tenant = await storage.getTenant(userId, req.params.id);
      if (!tenant) {
        res.status(404).json({ message: "Tenant not found" });
        return;
      }
      res.json(tenant);
    } catch (error) {
      console.error("Error fetching tenant:", error);
      res.status(500).json({ message: "Failed to fetch tenant" });
    }
  });
  app2.put("/api/tenants/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertTenantSchema.partial().parse(req.body);
      const tenant = await storage.updateTenant(userId, req.params.id, validatedData);
      if (!tenant) {
        res.status(404).json({ message: "Tenant not found" });
        return;
      }
      res.json(tenant);
    } catch (error) {
      console.error("Error updating tenant:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update tenant" });
      }
    }
  });
  app2.delete("/api/tenants/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await storage.deleteTenant(userId, req.params.id);
      if (!success) {
        res.status(404).json({ message: "Tenant not found" });
        return;
      }
      res.json({ message: "Tenant deleted successfully" });
    } catch (error) {
      console.error("Error deleting tenant:", error);
      res.status(500).json({ message: "Failed to delete tenant" });
    }
  });
  app2.post("/api/payments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(userId, validatedData);
      res.json(payment);
    } catch (error) {
      console.error("Error creating payment:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create payment" });
      }
    }
  });
  app2.get("/api/payments", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const payments2 = await storage.getPayments(userId);
      res.json(payments2);
    } catch (error) {
      console.error("Error fetching payments:", error);
      res.status(500).json({ message: "Failed to fetch payments" });
    }
  });
  app2.put("/api/payments/:id", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertPaymentSchema.partial().parse(req.body);
      const payment = await storage.updatePayment(userId, req.params.id, validatedData);
      if (!payment) {
        res.status(404).json({ message: "Payment not found" });
        return;
      }
      res.json(payment);
    } catch (error) {
      console.error("Error updating payment:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update payment" });
      }
    }
  });
  app2.get("/api/notifications", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications2 = await storage.getNotifications(userId);
      res.json(notifications2);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ message: "Failed to fetch notifications" });
    }
  });
  app2.post("/api/notifications", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertNotificationSchema.parse(req.body);
      const notification = await storage.createNotification(userId, validatedData);
      res.json(notification);
    } catch (error) {
      console.error("Error creating notification:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Validation error", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create notification" });
      }
    }
  });
  app2.put("/api/notifications/:id/read", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await storage.markNotificationAsRead(userId, req.params.id);
      if (!success) {
        res.status(404).json({ message: "Notification not found" });
        return;
      }
      res.json({ message: "Notification marked as read" });
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ message: "Failed to mark notification as read" });
    }
  });
  app2.put("/api/notifications/:id/confirm", isAuthenticated, async (req, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await storage.markNotificationAsConfirmed(userId, req.params.id);
      if (!success) {
        res.status(404).json({ message: "Notification not found" });
        return;
      }
      res.json({ message: "Notification confirmed" });
    } catch (error) {
      console.error("Error confirming notification:", error);
      res.status(500).json({ message: "Failed to confirm notification" });
    }
  });
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
