const API_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3001/api/chat';

export async function sendMessageToClaude(
  userMessage: string,
  conversationHistory: Array<{ role: string; content: string }>
): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messages: [
        ...conversationHistory,
        { role: 'user', content: userMessage }
      ],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'API Error');
  }

  const data = await response.json();
  return data.content;
}