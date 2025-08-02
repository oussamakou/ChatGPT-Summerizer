import axios from 'axios';

const deepseekClient = axios.create({
  baseURL: 'https://api.deepseek.com/v1',
  headers: {
    'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
    'Content-Type': 'application/json',
  },
});

export async function processWithDeepSeek(prompt: string, systemPrompt?: string) {
  try {
    console.log('Making DeepSeek API request...');
    const response = await deepseekClient.post('/chat/completions', {
      model: 'deepseek-chat',
      messages: [
        ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
        { role: 'user', content: prompt }
      ],
      temperature: 0.1,
      max_tokens: 4000,
      response_format: { type: "json_object" }
    });
    
    console.log('DeepSeek API response received');
    const content = response.data.choices[0].message.content;
    console.log('Raw response:', content);
    
    return content;
  } catch (error: any) {
    console.error('DeepSeek API error:', error.response?.data || error.message);
    if (error.response?.status === 401) {
      throw new Error('Invalid API key. Please check your DeepSeek API key in .env.local');
    }
    throw new Error(`DeepSeek API error: ${error.message}`);
  }
}

export { deepseekClient }; 