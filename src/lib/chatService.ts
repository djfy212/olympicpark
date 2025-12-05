const CHAT_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;
// const CHAT_RAG_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat_rag`;

export interface ChatResponse {
  reply: string;
  error?: string;
}

export async function sendChatMessage(message: string): Promise<string> {
  console.log("🚀 fetch 실행:", CHAT_FUNCTION_URL, message);
  try {
    const response = await fetch(CHAT_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ message }),
    });

    const data: ChatResponse = await response.json();
    return data.reply || '죄송합니다. 응답을 받을 수 없습니다.';
  } catch (error) {
    console.error('Chat service error:', error);
    throw error;
  }
}
