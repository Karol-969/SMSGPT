import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || "your_openai_api_key_here"
});

export async function generateChatGPTResponse(
  incomingMessage: string,
  systemPrompt?: string,
  maxLength = 160
): Promise<string> {
  try {
    const prompt = systemPrompt || "You are a helpful assistant that responds to SMS messages. Keep responses concise and under 160 characters.";
    
    const response = await openai.chat.completions.create({
      model: "gpt-4", // Using GPT-4 for better SMS compatibility
      messages: [
        {
          role: "system",
          content: `${prompt} Limit your response to ${maxLength} characters.`,
        },
        {
          role: "user",
          content: incomingMessage,
        },
      ],
      max_tokens: Math.ceil(maxLength / 2), // Approximate token limit based on character limit
      temperature: 1, // Use default temperature explicitly to avoid API errors
    });

    let aiResponse = response.choices[0].message.content || "I'm sorry, I couldn't generate a response.";
    
    // Ensure response doesn't exceed max length
    if (aiResponse.length > maxLength) {
      aiResponse = aiResponse.substring(0, maxLength - 3) + "...";
    }

    return aiResponse;
  } catch (error) {
    console.error("OpenAI API error:", error);
    throw new Error(`Failed to generate AI response: ${error instanceof Error ? error.message : "Unknown error"}`);
  }
}

export async function testOpenAIConnection(): Promise<{ success: boolean; responseTime: number; error?: string }> {
  const startTime = Date.now();
  
  try {
    await openai.chat.completions.create({
      model: "gpt-4",
      messages: [{ role: "user", content: "Hello" }],
      max_tokens: 5,
      temperature: 1, // Use default temperature explicitly to avoid API errors
    });
    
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
