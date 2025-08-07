import {
  users,
  properties,
  tenants,
  payments,
  notifications,
  type User,
  type UpsertUser,
  type Property,
  type InsertProperty,
  type Tenant,
  type InsertTenant,
  type Payment,
  type InsertPayment,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc, or, gte, lte, count, sum } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Property operations
  createProperty(userId: string, property: InsertProperty): Promise<Property>;
  getProperties(userId: string): Promise<Property[]>;
  getProperty(userId: string, propertyId: string): Promise<Property | undefined>;
  updateProperty(userId: string, propertyId: string, property: Partial<InsertProperty>): Promise<Property | undefined>;
  deleteProperty(userId: string, propertyId: string): Promise<boolean>;
  
  // Tenant operations
  createTenant(userId: string, tenant: InsertTenant): Promise<Tenant>;
  getTenants(userId: string): Promise<(Tenant & { property: Property })[]>;
  getTenant(userId: string, tenantId: string): Promise<(Tenant & { property: Property }) | undefined>;
  updateTenant(userId: string, tenantId: string, tenant: Partial<InsertTenant>): Promise<Tenant | undefined>;
  deleteTenant(userId: string, tenantId: string): Promise<boolean>;
  
  // Payment operations
  createPayment(userId: string, payment: InsertPayment): Promise<Payment>;
  getPayments(userId: string): Promise<(Payment & { tenant: Tenant & { property: Property } })[]>;
  getPayment(userId: string, paymentId: string): Promise<Payment | undefined>;
  updatePayment(userId: string, paymentId: string, payment: Partial<InsertPayment>): Promise<Payment | undefined>;
  
  // Notification operations
  createNotification(userId: string, notification: InsertNotification): Promise<Notification>;
  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationAsRead(userId: string, notificationId: string): Promise<boolean>;
  markNotificationAsConfirmed(userId: string, notificationId: string): Promise<boolean>;
  
  // Dashboard statistics
  getDashboardStats(userId: string): Promise<{
    totalProperties: number;
    totalTenants: number;
    monthlyRevenue: number;
    pendingPayments: number;
    paymentStats: {
      paid: number;
      unpaid: number;
      partial: number;
    };
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Property operations
  async createProperty(userId: string, property: InsertProperty): Promise<Property> {
    const [newProperty] = await db
      .insert(properties)
      .values({ ...property, userId })
      .returning();
    return newProperty;
  }

  async getProperties(userId: string): Promise<Property[]> {
    return await db
      .select()
      .from(properties)
      .where(and(eq(properties.userId, userId), eq(properties.isActive, true)))
      .orderBy(desc(properties.createdAt));
  }

  async getProperty(userId: string, propertyId: string): Promise<Property | undefined> {
    const [property] = await db
      .select()
      .from(properties)
      .where(and(eq(properties.id, propertyId), eq(properties.userId, userId)));
    return property;
  }

  async updateProperty(userId: string, propertyId: string, property: Partial<InsertProperty>): Promise<Property | undefined> {
    const [updatedProperty] = await db
      .update(properties)
      .set({ ...property, updatedAt: new Date() })
      .where(and(eq(properties.id, propertyId), eq(properties.userId, userId)))
      .returning();
    return updatedProperty;
  }

  async deleteProperty(userId: string, propertyId: string): Promise<boolean> {
    const result = await db
      .update(properties)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(properties.id, propertyId), eq(properties.userId, userId)));
    return result.rowCount > 0;
  }

  // Tenant operations
  async createTenant(userId: string, tenant: InsertTenant): Promise<Tenant> {
    const [newTenant] = await db
      .insert(tenants)
      .values({ ...tenant, userId })
      .returning();
    return newTenant;
  }

  async getTenants(userId: string): Promise<(Tenant & { property: Property })[]> {
    return await db
      .select({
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
        property: properties,
      })
      .from(tenants)
      .innerJoin(properties, eq(tenants.propertyId, properties.id))
      .where(and(eq(tenants.userId, userId), eq(tenants.isActive, true)))
      .orderBy(desc(tenants.createdAt));
  }

  async getTenant(userId: string, tenantId: string): Promise<(Tenant & { property: Property }) | undefined> {
    const [tenant] = await db
      .select({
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
        property: properties,
      })
      .from(tenants)
      .innerJoin(properties, eq(tenants.propertyId, properties.id))
      .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)));
    return tenant;
  }

  async updateTenant(userId: string, tenantId: string, tenant: Partial<InsertTenant>): Promise<Tenant | undefined> {
    const [updatedTenant] = await db
      .update(tenants)
      .set({ ...tenant, updatedAt: new Date() })
      .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)))
      .returning();
    return updatedTenant;
  }

  async deleteTenant(userId: string, tenantId: string): Promise<boolean> {
    const result = await db
      .update(tenants)
      .set({ isActive: false, updatedAt: new Date() })
      .where(and(eq(tenants.id, tenantId), eq(tenants.userId, userId)));
    return result.rowCount > 0;
  }

  // Payment operations
  async createPayment(userId: string, payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db
      .insert(payments)
      .values({ ...payment, userId })
      .returning();
    return newPayment;
  }

  async getPayments(userId: string): Promise<(Payment & { tenant: Tenant & { property: Property } })[]> {
    return await db
      .select({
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
          property: properties,
        },
      })
      .from(payments)
      .innerJoin(tenants, eq(payments.tenantId, tenants.id))
      .innerJoin(properties, eq(payments.propertyId, properties.id))
      .where(eq(payments.userId, userId))
      .orderBy(desc(payments.dueDate));
  }

  async getPayment(userId: string, paymentId: string): Promise<Payment | undefined> {
    const [payment] = await db
      .select()
      .from(payments)
      .where(and(eq(payments.id, paymentId), eq(payments.userId, userId)));
    return payment;
  }

  async updatePayment(userId: string, paymentId: string, payment: Partial<InsertPayment>): Promise<Payment | undefined> {
    const [updatedPayment] = await db
      .update(payments)
      .set({ ...payment, updatedAt: new Date() })
      .where(and(eq(payments.id, paymentId), eq(payments.userId, userId)))
      .returning();
    return updatedPayment;
  }

  // Notification operations
  async createNotification(userId: string, notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db
      .insert(notifications)
      .values({ ...notification, userId })
      .returning();
    return newNotification;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async markNotificationAsRead(userId: string, notificationId: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isRead: true, updatedAt: new Date() })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
    return result.rowCount > 0;
  }

  async markNotificationAsConfirmed(userId: string, notificationId: string): Promise<boolean> {
    const result = await db
      .update(notifications)
      .set({ isConfirmed: true, updatedAt: new Date() })
      .where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
    return result.rowCount > 0;
  }

  // Dashboard statistics
  async getDashboardStats(userId: string): Promise<{
    totalProperties: number;
    totalTenants: number;
    monthlyRevenue: number;
    pendingPayments: number;
    paymentStats: {
      paid: number;
      unpaid: number;
      partial: number;
    };
  }> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // Count properties
    const [propertyCount] = await db
      .select({ count: count() })
      .from(properties)
      .where(and(eq(properties.userId, userId), eq(properties.isActive, true)));

    // Count tenants
    const [tenantCount] = await db
      .select({ count: count() })
      .from(tenants)
      .where(and(eq(tenants.userId, userId), eq(tenants.isActive, true)));

    // Calculate monthly revenue
    const [revenueResult] = await db
      .select({ revenue: sum(payments.paidAmount) })
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          eq(payments.status, 'paid'),
          gte(payments.paidDate, startOfMonth),
          lte(payments.paidDate, endOfMonth)
        )
      );

    // Count pending payments
    const [pendingCount] = await db
      .select({ count: count() })
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          or(eq(payments.status, 'unpaid'), eq(payments.status, 'partial')),
          gte(payments.dueDate, now)
        )
      );

    // Payment status counts
    const [paidCount] = await db
      .select({ count: count() })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, 'paid')));

    const [unpaidCount] = await db
      .select({ count: count() })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, 'unpaid')));

    const [partialCount] = await db
      .select({ count: count() })
      .from(payments)
      .where(and(eq(payments.userId, userId), eq(payments.status, 'partial')));

    return {
      totalProperties: propertyCount.count || 0,
      totalTenants: tenantCount.count || 0,
      monthlyRevenue: Number(revenueResult.revenue) || 0,
      pendingPayments: pendingCount.count || 0,
      paymentStats: {
        paid: paidCount.count || 0,
        unpaid: unpaidCount.count || 0,
        partial: partialCount.count || 0,
      },
    };
  }
}

export const storage = new DatabaseStorage();
