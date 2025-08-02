# ChatGPT Conversation Summarizer

A powerful web application that transforms ChatGPT conversations into structured summaries, actionable SMART to-dos, and strategic insights. Built with Next.js, TypeScript, and Tailwind CSS.

![ChatGPT Conversation Summarizer](public/preview.png)

## Features

- **Dual Input Methods**:
  - Direct text paste of ChatGPT conversations
  - ChatGPT share URL processing
  
- **Comprehensive Analysis**:
  - Executive summaries
  - Key points extraction
  - Main conclusions
  - Context identification

- **SMART Task Generation**:
  - Immediate actions (24-48h)
  - Short-term goals (1-2 weeks)
  - Long-term objectives (1+ month)
  - Prerequisites tracking

- **Strategic Insights**:
  - Quick wins identification
  - Strategic opportunities
  - Pattern recognition
  - Risk assessment
  - Resource needs analysis
  - Follow-up questions

- **Multiple Export Formats**:
  - Notion-compatible markdown
  - Email template
  - Markdown file
  - JSON data

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI & shadcn/ui
- **APIs**: DeepSeek AI for processing
- **Web Scraping**: Playwright & Cheerio
- **Form Validation**: Zod
- **Toast Notifications**: Sonner

## Getting Started

### Prerequisites

- Node.js 16.x or later
- npm or yarn
- A DeepSeek API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/oussamakou/ChatGPT-Summerizer.git
cd chatgpt-summarizer
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Create a `.env.local` file in the root directory:
```env
DEEPSEEK_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
# or
yarn dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Choose your input method:
   - Paste your ChatGPT conversation text directly
   - Or provide a ChatGPT share URL

2. Click "Process Conversation" and wait for the analysis

3. Review the generated:
   - Summary with key points
   - SMART to-do lists
   - Strategic insights

4. Export the results in your preferred format:
   - Copy to clipboard for Notion or Email
   - Download as Markdown or JSON

## Environment Variables

- `DEEPSEEK_API_KEY`: Your DeepSeek AI API key for conversation processing

## Project Structure

```
chatgpt-summarizer/
├── src/
│   ├── app/              # Next.js app router
│   ├── components/       # React components
│   │   └── ui/          # Reusable UI components
│   └── lib/             # Utility functions and business logic
├── public/              # Static assets
└── memory-bank/         # Documentation and development notes
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [shadcn/ui](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)

## Contact

Oussama Koudhai Linkedin - [@oussama-koudhai](https://www.linkedin.com/in/oussama-koudhai)

Project Link: [https://github.com/oussamakou/ChatGPT-Summerizer](https://github.com/oussamakou/ChatGPT-Summerizer)
