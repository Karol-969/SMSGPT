import { type Message, type InsertMessage, type Configuration, type InsertConfiguration, type SystemStatus, type InsertSystemStatus } from "@shared/schema";
import { randomUUID } from "crypto";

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
      { key: "openai_model", value: "gpt-5", description: "OpenAI model to use for responses" },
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

export const storage = new MemStorage();
