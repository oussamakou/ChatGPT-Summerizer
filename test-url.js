import { extractConversationFromUrl } from './src/lib/url-processor.js';

const testUrl = 'https://chatgpt.com/share/6859f927-0a8c-8013-8061-d80de91536f9';

console.log('Testing URL extraction with:', testUrl);

try {
  const result = await extractConversationFromUrl(testUrl);
  console.log('SUCCESS!');
  console.log('Extracted conversation length:', result.length);
  console.log('Extracted conversation preview:');
  console.log(result.substring(0, 500));
} catch (error) {
  console.log('ERROR:', error.message);
  console.log('Full error:', error);
} 