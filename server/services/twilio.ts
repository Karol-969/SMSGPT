import twilio from "twilio";

const accountSid = process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID_ENV_VAR || "your_twilio_account_sid";
const authToken = process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_AUTH_TOKEN_ENV_VAR || "your_twilio_auth_token";

const client = twilio(accountSid, authToken);

export interface SendSMSResult {
  success: boolean;
  messageSid?: string;
  error?: string;
}

export async function sendSMS(
  to: string,
  message: string,
  from: string
): Promise<SendSMSResult> {
  try {
    const result = await client.messages.create({
      body: message,
      to: to,
      from: from,
    });

    return {
      success: true,
      messageSid: result.sid,
    };
  } catch (error) {
    console.error("Twilio SMS error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function testTwilioConnection(): Promise<{ success: boolean; responseTime: number; error?: string }> {
  const startTime = Date.now();
  
  try {
    // Test connection by fetching account details
    await client.api.accounts(accountSid).fetch();
    
    return {
      success: true,
      responseTime: Date.now() - startTime,
    };
  } catch (error) {
    return {
      success: false,
      responseTime: Date.now() - startTime,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export function validateWebhookSignature(
  twilioSignature: string,
  url: string,
  params: Record<string, string>
): boolean {
  try {
    return twilio.validateRequest(authToken, twilioSignature, url, params);
  } catch (error) {
    console.error("Webhook validation error:", error);
    return false;
  }
}
