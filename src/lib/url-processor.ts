import { load } from 'cheerio';
import { chromium } from 'playwright';

export async function extractConversationFromUrl(url: string): Promise<string> {
  try {
    // Validate URL format
    if (!url.includes('chatgpt.com/share/') && !url.includes('chat.openai.com/share/')) {
      throw new Error('Invalid ChatGPT share URL format');
    }

    console.log('Fetching ChatGPT shared conversation from:', url);

    // Skip simple fetch for ChatGPT URLs since they require JavaScript rendering
    console.log('Using browser-based extraction for ChatGPT shared URL...');
    return await tryBrowserExtraction(url);

  } catch (error) {
    console.error('Error extracting conversation from URL:', error);
    throw error;
  }
}

async function trySimpleFetch(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      console.log(`Simple fetch failed: ${response.status} ${response.statusText}`);
      return null;
    }

    const html = await response.text();
    console.log('HTML fetched, length:', html.length);

    return parseConversationFromHtml(html);
  } catch (error) {
    console.log('Simple fetch error:', error);
    return null;
  }
}

async function tryBrowserExtraction(url: string): Promise<string> {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  try {
    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    });
    
    const page = await context.newPage();
    
    console.log('Navigating to ChatGPT shared page...');
    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
    
    // Wait for content to load
    await page.waitForTimeout(3000);
    
         // Extract the conversation content specifically from ChatGPT shared pages
     let conversation = '';
     
     try {
       // Look for article elements that contain the conversation
       conversation = await page.evaluate(() => {
         const articles = document.querySelectorAll('article');
         let conversationText = '';
         
         articles.forEach((article, index) => {
           // Look for headings that indicate user/assistant messages
           const heading = article.querySelector('h5, h6');
           if (heading) {
             const role = heading.textContent?.trim() || '';
             
             if (role.includes('You said:')) {
               // Get content after the heading
               let content = '';
               
               // Try multiple approaches to get content
               const directContent = article.querySelector('div, p, span:not(h5):not(h6)');
               if (directContent) {
                 content = directContent.textContent?.trim() || '';
               }
               
               // Fallback: get all text and remove heading
               if (!content) {
                 const allText = article.textContent || '';
                 content = allText.replace(role, '').trim();
               }
               
               if (content && content.length > 0) {
                 conversationText += `User: ${content}\n\n`;
               }
             } else if (role.includes('ChatGPT said:')) {
               // Get content after the heading - more comprehensive approach
               let content = '';
               
               // Get all child elements except the heading
               const contentElements = Array.from(article.children).filter(child => 
                 !child.matches('h5, h6')
               );
               
               if (contentElements.length > 0) {
                 content = contentElements.map(el => el.textContent?.trim() || '').join(' ').trim();
               }
               
               // Fallback: get all text and remove heading
               if (!content) {
                 const allText = article.textContent || '';
                 content = allText.replace(role, '').trim();
               }
               
               if (content && content.length > 0) {
                 conversationText += `ChatGPT: ${content}\n\n`;
               }
             }
           }
         });
         
         console.log('Extracted from DOM, length:', conversationText.length);
         console.log('Sample content:', conversationText.substring(0, 200));
         return conversationText;
       });
       
       console.log('Extracted conversation from articles:', conversation.substring(0, 300));
     } catch (e) {
       console.log('Failed to extract from articles, trying fallback...', e);
     }
    
    // If no specific selectors worked, get all text content
    if (!conversation || conversation.length < 100) {
      console.log('Specific selectors failed, extracting all page text...');
      conversation = await page.evaluate(() => {
        // Remove script and style elements
        const scripts = document.querySelectorAll('script, style, noscript');
        scripts.forEach(el => el.remove());
        
        // Get main content areas
        const mainSelectors = ['main', 'article', '[role="main"]', 'body'];
        for (const sel of mainSelectors) {
          const el = document.querySelector(sel);
          if (el && el.textContent && el.textContent.length > 200) {
            return el.textContent;
          }
        }
        
        return document.body.textContent || '';
      });
    }
    
         // Clean up the extracted text but preserve structure
     conversation = conversation
       .replace(/\s+/g, ' ')
       .replace(/\n\s*\n/g, '\n')
       .trim();
     
     // If conversation seems incomplete, try getting raw text
     if (conversation.length < 1000) {
       console.log('Conversation seems short, trying raw text extraction...');
       const rawText = await page.evaluate(() => {
         // Get all article text content without any processing
         const articles = document.querySelectorAll('article');
         let fullText = '';
         
         articles.forEach((article) => {
           const heading = article.querySelector('h5, h6');
           if (heading) {
             const role = heading.textContent?.trim() || '';
             if (role.includes('You said:') || role.includes('ChatGPT said:')) {
               const fullContent = article.textContent || '';
               fullText += fullContent + '\n\n';
             }
           }
         });
         
         return fullText;
       });
       
       if (rawText.length > conversation.length) {
         console.log('Using raw text, length:', rawText.length);
         conversation = rawText;
       }
     }
    
    console.log('Browser extraction - conversation length:', conversation.length);
    console.log('Browser extraction - preview:', conversation.substring(0, 300));
    
    if (!conversation || conversation.length < 100) {
      throw new Error('Could not extract meaningful conversation content from the shared URL. The page might not contain a conversation or the format may have changed.');
    }
    
    return conversation;
    
  } finally {
    await browser.close();
  }
}

function parseConversationFromHtml(html: string): string {
  try {
    const $ = load(html);
    let conversation = '';

    // Method 1: Try to find JSON data in script tags
    $('script').each((_index, element) => {
      const scriptContent = $(element).html();
      if (scriptContent && scriptContent.includes('__NEXT_DATA__')) {
        try {
          const jsonMatch = scriptContent.match(/window\.__NEXT_DATA__ = ({.*});/);
          if (jsonMatch) {
            const data = JSON.parse(jsonMatch[1]);
            conversation = extractFromNextData(data);
            if (conversation) return false; // Break the loop
          }
        } catch (e) {
          // Continue to next method
        }
      }
    });

    if (conversation) return conversation;

    // Method 2: Try to extract from meta tags or structured data
    const metaDescription = $('meta[name="description"]').attr('content');
    if (metaDescription && metaDescription.length > 100) {
      conversation = metaDescription;
    }

    if (conversation) return conversation;

    // Method 3: Try to extract from visible text content
    const mainContent = $('main, article, .conversation, [data-testid*="conversation"]').text();
    if (mainContent && mainContent.length > 100) {
      conversation = mainContent;
    }

    if (conversation) return conversation;

    // Method 4: Extract all text and try to format it
    const bodyText = $('body').text();
    if (bodyText && bodyText.length > 100) {
      // Clean up the text and format it as a conversation
      conversation = bodyText
        .replace(/\s+/g, ' ')
        .trim()
        .substring(0, 10000); // Limit length
    }

    return conversation;
  } catch (error) {
    console.error('Error parsing HTML:', error);
    throw new Error('Failed to parse conversation content from HTML');
  }
}

function extractFromNextData(data: any): string {
  try {
    // Navigate through the Next.js data structure to find conversation content
    // This is a best-effort approach as the structure may change
    if (data.props && data.props.pageProps) {
      const pageProps = data.props.pageProps;
      
      // Look for conversation data in various possible locations
      const possiblePaths = [
        'serverResponse.data.conversation',
        'conversation',
        'messages',
        'chat',
        'dialogue'
      ];

      for (const path of possiblePaths) {
        const value = getNestedValue(pageProps, path);
        if (value) {
          if (typeof value === 'string') return value;
          if (Array.isArray(value)) return formatMessages(value);
          if (typeof value === 'object') return JSON.stringify(value, null, 2);
        }
      }
    }

    return '';
  } catch (error) {
    console.error('Error extracting from Next.js data:', error);
    return '';
  }
}

function getNestedValue(obj: any, path: string): any {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : null;
  }, obj);
}

function formatMessages(messages: any[]): string {
  try {
    return messages
      .map((msg: any) => {
        const role = msg.role || msg.author || 'Unknown';
        const content = msg.content || msg.message || msg.text || '';
        return `${role}: ${content}`;
      })
      .join('\n\n');
  } catch (error) {
    return JSON.stringify(messages, null, 2);
  }
} 