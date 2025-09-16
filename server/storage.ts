import { type Message, type InsertMessage, type Configuration, type InsertConfiguration, type SystemStatus, type InsertSystemStatus, messages, configurations, systemStatus } from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, desc, gte, lt, sql } from "drizzle-orm";

export interface IStorage {
  // Messages
  createMessage(message: InsertMessage): Promise<Message>;
  getMessage(id: string): Promise<Message | undefined>;
  getMessages(limit?: number): Promise<Message[]>;
  updateMessage(id: string, updates: Partial<Message>): Promise<Message | undefined>;
  getMessagesByPhoneNumber(phoneNumber: string, limit?: number): Promise<Message[]>;
  getMessagesToday(): Promise<Message[]>;
  
  // Configurations
  getConfiguration(key: string): Promise<Configuration | undefined>;
  setConfiguration(config: InsertConfiguration): Promise<Configuration>;
  getAllConfigurations(): Promise<Configuration[]>;
  
  // System Status
  getSystemStatus(service: string): Promise<SystemStatus | undefined>;
  updateSystemStatus(status: InsertSystemStatus): Promise<SystemStatus>;
  getAllSystemStatuses(): Promise<SystemStatus[]>;
}

export class MemStorage implements IStorage {
  private messages: Map<string, Message>;
  private configurations: Map<string, Configuration>;
  private systemStatuses: Map<string, SystemStatus>;

  constructor() {
    this.messages = new Map();
    this.configurations = new Map();
    this.systemStatuses = new Map();
    
    // Initialize default configurations
    this.initializeDefaultConfigurations();
    this.initializeDefaultSystemStatuses();
  }

  private async initializeDefaultConfigurations() {
    const defaultConfigs = [
      { key: "twilio_phone_number", value: "+15551234567", description: "Twilio phone number for SMS" },
      { key: "openai_model", value: "gpt-4", description: "OpenAI model to use for responses" },
      { key: "max_response_length", value: "160", description: "Maximum response length in characters" },
      { key: "system_prompt", value: "You are a helpful assistant that responds to SMS messages. Keep responses concise and under 160 characters.", description: "System prompt for ChatGPT" },
    ];

    for (const config of defaultConfigs) {
      await this.setConfiguration(config);
    }
  }

  private async initializeDefaultSystemStatuses() {
    const services = ["twilio_webhook", "openai_api", "sms_delivery", "database"];
    
    for (const service of services) {
      await this.updateSystemStatus({
        service,
        status: "online",
        responseTime: Math.floor(Math.random() * 1000) + 200, // Random response time for demo
      });
    }
  }

  // Messages
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      createdAt: new Date(),
      status: insertMessage.status || "pending",
      error: insertMessage.error || null,
      outgoingMessage: insertMessage.outgoingMessage || null,
      responseTime: insertMessage.responseTime || null,
      twilioMessageSid: insertMessage.twilioMessageSid || null,
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessage(id: string): Promise<Message | undefined> {
    return this.messages.get(id);
  }

  async getMessages(limit = 50): Promise<Message[]> {
    const messages = Array.from(this.messages.values())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
    return messages;
  }

  async updateMessage(id: string, updates: Partial<Message>): Promise<Message | undefined> {
    const message = this.messages.get(id);
    if (!message) return undefined;
    
    const updatedMessage = { ...message, ...updates };
    this.messages.set(id, updatedMessage);
    return updatedMessage;
  }

  async getMessagesByPhoneNumber(phoneNumber: string, limit = 20): Promise<Message[]> {
    const messages = Array.from(this.messages.values())
      .filter(m => m.phoneNumber === phoneNumber)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0))
      .slice(0, limit);
    return messages;
  }

  async getMessagesToday(): Promise<Message[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return Array.from(this.messages.values())
      .filter(m => m.createdAt && m.createdAt >= today);
  }

  // Configurations
  async getConfiguration(key: string): Promise<Configuration | undefined> {
    return this.configurations.get(key);
  }

  async setConfiguration(config: InsertConfiguration): Promise<Configuration> {
    const existing = this.configurations.get(config.key);
    const configuration: Configuration = {
      id: existing?.id || randomUUID(),
      ...config,
      description: config.description || null,
      updatedAt: new Date(),
    };
    this.configurations.set(config.key, configuration);
    return configuration;
  }

  async getAllConfigurations(): Promise<Configuration[]> {
    return Array.from(this.configurations.values());
  }

  // System Status
  async getSystemStatus(service: string): Promise<SystemStatus | undefined> {
    return this.systemStatuses.get(service);
  }

  async updateSystemStatus(status: InsertSystemStatus): Promise<SystemStatus> {
    const existing = this.systemStatuses.get(status.service);
    const systemStatus: SystemStatus = {
      id: existing?.id || randomUUID(),
      ...status,
      responseTime: status.responseTime || null,
      errorMessage: status.errorMessage || null,
      lastChecked: new Date(),
    };
    this.systemStatuses.set(status.service, systemStatus);
    return systemStatus;
  }

  async getAllSystemStatuses(): Promise<SystemStatus[]> {
    return Array.from(this.systemStatuses.values());
  }
}

// Database Storage Implementation
export class DatabaseStorage implements IStorage {
  constructor() {
    // Initialize default data on startup
    this.initializeDefaultData();
  }

  private async initializeDefaultData() {
    try {
      // Initialize default configurations
      const defaultConfigs = [
        { key: "twilio_phone_number", value: "+61489264213", description: "Australian Twilio phone number for SMS" },
        { key: "openai_model", value: "gpt-4", description: "OpenAI model to use for responses" },
        { key: "max_response_length", value: "160", description: "Maximum response length in characters" },
        { key: "system_prompt", value: "You are a helpful assistant that responds to SMS messages. Keep responses concise and under 160 characters.", description: "System prompt for ChatGPT" },
      ];

      for (const config of defaultConfigs) {
        const existing = await this.getConfiguration(config.key);
        if (!existing) {
          await this.setConfiguration(config);
        }
      }

      // Initialize default system statuses
      const services = ["twilio_webhook", "openai_api", "sms_delivery", "database"];
      
      for (const service of services) {
        const existing = await this.getSystemStatus(service);
        if (!existing) {
          await this.updateSystemStatus({
            service,
            status: "online",
            responseTime: Math.floor(Math.random() * 1000) + 200,
          });
        }
      }
    } catch (error) {
      console.error('Error initializing default data:', error);
    }
  }

  // Messages
  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db
      .insert(messages)
      .values(insertMessage)
      .returning();
    return message;
  }

  async getMessage(id: string): Promise<Message | undefined> {
    const [message] = await db
      .select()
      .from(messages)
      .where(eq(messages.id, id));
    return message || undefined;
  }

  async getMessages(limit = 50): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .orderBy(desc(messages.createdAt))
      .limit(limit);
  }

  async updateMessage(id: string, updates: Partial<Message>): Promise<Message | undefined> {
    const [message] = await db
      .update(messages)
      .set(updates)
      .where(eq(messages.id, id))
      .returning();
    return message || undefined;
  }

  async getMessagesByPhoneNumber(phoneNumber: string, limit = 20): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.phoneNumber, phoneNumber))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
  }

  async getMessagesToday(): Promise<Message[]> {
    // Use database-level date truncation to avoid timezone issues
    return await db
      .select()
      .from(messages)
      .where(
        sql`DATE_TRUNC('day', ${messages.createdAt}) = DATE_TRUNC('day', NOW())`
      );
  }

  // Configurations
  async getConfiguration(key: string): Promise<Configuration | undefined> {
    const [config] = await db
      .select()
      .from(configurations)
      .where(eq(configurations.key, key));
    return config || undefined;
  }

  async setConfiguration(config: InsertConfiguration): Promise<Configuration> {
    // Try to update first, then insert if not exists
    const existing = await this.getConfiguration(config.key);
    
    if (existing) {
      const [updated] = await db
        .update(configurations)
        .set({ ...config, updatedAt: new Date() })
        .where(eq(configurations.key, config.key))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(configurations)
        .values(config)
        .returning();
      return created;
    }
  }

  async getAllConfigurations(): Promise<Configuration[]> {
    return await db.select().from(configurations);
  }

  // System Status
  async getSystemStatus(service: string): Promise<SystemStatus | undefined> {
    const [status] = await db
      .select()
      .from(systemStatus)
      .where(eq(systemStatus.service, service));
    return status || undefined;
  }

  async updateSystemStatus(status: InsertSystemStatus): Promise<SystemStatus> {
    const existing = await this.getSystemStatus(status.service);
    
    if (existing) {
      const [updated] = await db
        .update(systemStatus)
        .set({ ...status, lastChecked: new Date() })
        .where(eq(systemStatus.service, status.service))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(systemStatus)
        .values(status)
        .returning();
      return created;
    }
  }

  async getAllSystemStatuses(): Promise<SystemStatus[]> {
    return await db.select().from(systemStatus);
  }
}

export const storage = new DatabaseStorage();
