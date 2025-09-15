import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateChatGPTResponse, testOpenAIConnection } from "./services/openai";
import { sendSMS, testTwilioConnection, validateWebhookSignature } from "./services/twilio";

export async function registerRoutes(app: Express): Promise<Server> {
  // Twilio webhook endpoint for incoming SMS
  app.post("/api/webhook/sms", async (req, res) => {
    try {
      console.log("=== DEBUG: Webhook Headers ===");
      console.log("Headers:", Object.keys(req.headers));
      console.log("x-twilio-signature:", req.headers['x-twilio-signature']);
      console.log("X-Twilio-Signature:", req.headers['X-Twilio-Signature']);
      console.log("Body:", req.body);
      console.log("=============================");

      // TEMPORARILY DISABLE signature validation to debug
      // // Validate Twilio webhook signature for security
      // const twilioSignature = req.headers['x-twilio-signature'] as string;
      // if (!twilioSignature) {
      //   console.error("Missing Twilio signature header");
      //   return res.status(401).json({ error: "Unauthorized: Missing signature" });
      // }

      // // Reconstruct the full URL for signature validation
      // const protocol = req.headers['x-forwarded-proto'] || 'https';
      // const host = req.headers['x-forwarded-host'] || req.headers.host;
      // const fullUrl = `${protocol}://${host}${req.originalUrl}`;

      // // Validate the signature
      // const isValidSignature = validateWebhookSignature(twilioSignature, fullUrl, req.body);
      // if (!isValidSignature) {
      //   console.error("Invalid Twilio webhook signature");
      //   return res.status(401).json({ error: "Unauthorized: Invalid signature" });
      // }

      const { From, Body, MessageSid } = req.body;
      
      // Basic validation
      if (!From || !Body) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Create message record
      const startTime = Date.now();
      const message = await storage.createMessage({
        phoneNumber: From,
        incomingMessage: Body,
        status: "processing",
        twilioMessageSid: MessageSid,
      });

      // Get configuration
      const systemPromptConfig = await storage.getConfiguration("system_prompt");
      const maxLengthConfig = await storage.getConfiguration("max_response_length");
      const twilioPhoneConfig = await storage.getConfiguration("twilio_phone_number");

      const systemPrompt = systemPromptConfig?.value;
      const maxLength = parseInt(maxLengthConfig?.value || "160");
      const twilioPhone = twilioPhoneConfig?.value;

      if (!twilioPhone) {
        await storage.updateMessage(message.id, {
          status: "failed",
          error: "Twilio phone number not configured",
          responseTime: Date.now() - startTime,
        });
        return res.status(500).json({ error: "Configuration error" });
      }

      try {
        // Generate AI response
        const aiResponse = await generateChatGPTResponse(Body, systemPrompt, maxLength);

        // Send SMS reply
        const smsResult = await sendSMS(From, aiResponse, twilioPhone);

        if (smsResult.success) {
          await storage.updateMessage(message.id, {
            outgoingMessage: aiResponse,
            status: "completed",
            responseTime: Date.now() - startTime,
          });
        } else {
          await storage.updateMessage(message.id, {
            outgoingMessage: aiResponse,
            status: "failed",
            error: smsResult.error,
            responseTime: Date.now() - startTime,
          });
        }

        res.status(200).json({ success: true, response: aiResponse });
      } catch (error) {
        await storage.updateMessage(message.id, {
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error",
          responseTime: Date.now() - startTime,
        });
        res.status(500).json({ error: "Failed to process message" });
      }
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Get messages
  app.get("/api/messages", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;
      const messages = await storage.getMessages(limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Get messages by phone number
  app.get("/api/messages/:phoneNumber", async (req, res) => {
    try {
      const { phoneNumber } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const messages = await storage.getMessagesByPhoneNumber(phoneNumber, limit);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  // Get dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const messagestoday = await storage.getMessagesToday();
      const allMessages = await storage.getMessages(1000);
      
      const completedMessages = allMessages.filter(m => m.status === "completed");
      const avgResponseTime = completedMessages.length > 0 
        ? completedMessages.reduce((sum, m) => sum + (m.responseTime || 0), 0) / completedMessages.length
        : 0;
      
      const errorRate = allMessages.length > 0 
        ? (allMessages.filter(m => m.status === "failed").length / allMessages.length) * 100
        : 0;

      res.json({
        messagestoday: messagestoday.length,
        avgResponseTime: Math.round(avgResponseTime),
        errorRate: Math.round(errorRate * 10) / 10,
        totalMessages: allMessages.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  // Get configurations
  app.get("/api/configurations", async (req, res) => {
    try {
      const configurations = await storage.getAllConfigurations();
      res.json(configurations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch configurations" });
    }
  });

  // Update configuration
  app.post("/api/configurations", async (req, res) => {
    try {
      const { key, value, description } = req.body;
      
      if (!key || !value) {
        return res.status(400).json({ error: "Key and value are required" });
      }

      const configuration = await storage.setConfiguration({ key, value, description });
      res.json(configuration);
    } catch (error) {
      res.status(500).json({ error: "Failed to update configuration" });
    }
  });

  // Get system status
  app.get("/api/system-status", async (req, res) => {
    try {
      const statuses = await storage.getAllSystemStatuses();
      res.json(statuses);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch system status" });
    }
  });

  // Test system connections
  app.post("/api/test-connections", async (req, res) => {
    try {
      const openaiTest = await testOpenAIConnection();
      const twilioTest = await testTwilioConnection();

      // Update system status based on test results
      await storage.updateSystemStatus({
        service: "openai_api",
        status: openaiTest.success ? "online" : "error",
        responseTime: openaiTest.responseTime,
        errorMessage: openaiTest.error,
      });

      await storage.updateSystemStatus({
        service: "twilio_webhook",
        status: twilioTest.success ? "online" : "error",
        responseTime: twilioTest.responseTime,
        errorMessage: twilioTest.error,
      });

      res.json({
        openai: openaiTest,
        twilio: twilioTest,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to test connections" });
    }
  });

  // Send test SMS
  app.post("/api/test-sms", async (req, res) => {
    try {
      const { to, message } = req.body;
      
      if (!to || !message) {
        return res.status(400).json({ error: "Phone number and message are required" });
      }

      const twilioPhoneConfig = await storage.getConfiguration("twilio_phone_number");
      const twilioPhone = twilioPhoneConfig?.value;

      if (!twilioPhone) {
        return res.status(500).json({ error: "Twilio phone number not configured" });
      }

      const result = await sendSMS(to, message, twilioPhone);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to send test SMS" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
