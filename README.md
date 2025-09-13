# Rose Concierge Chatbot Demo

A sophisticated AI chatbot for Rose jewelry showroom with n8n backend automation and modern frontend.

## 🌟 Features

- **Smart Intent Recognition**: Advanced classification for browse, appointment, directions, FAQ, and handoff
- **Product Catalog**: Browse jewelry with filtering by budget, category, and preferences
- **Appointment Booking**: Progressive data collection with smart scheduling
- **Location Services**: Smart directions with geolocation integration
- **FAQ System**: Comprehensive knowledge base for store policies and care
- **Human Handoff**: Multi-channel escalation (WhatsApp, phone, email)
- **Session Persistence**: User context maintained across conversations
- **Responsive Design**: Mobile-first UI with Rose brand styling

## 🏗️ Architecture

```
Frontend (HTML/JS) → Node.js Proxy → n8n Webhook → Intent Router → Specialized Handlers
```

### Components
- **Frontend**: Vanilla HTML + Tailwind CSS with AOS animations
- **Backend**: Node.js/Express proxy server
- **Automation**: n8n workflow with advanced intent classification
- **Styling**: Rose brand colors (oxblood, blush, paper) with Cormorant + Lato fonts

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup n8n Workflow
1. Import `n8n_rose_main_chat_workflow.json` into your n8n instance
2. Activate the workflow
3. Copy the webhook URL (format: `https://your-n8n.com/webhook/chat`)

### 3. Configure Environment
```bash
cp .env.example .env
# Edit .env and add your n8n webhook URL
```

### 4. Run Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see the chatbot in action!

## 📱 Frontend Features

### UI/UX
- **Brand-consistent styling** with Rose color palette
- **Smooth animations** using AOS library
- **Accessible design** with proper ARIA labels
- **Mobile-responsive** layout
- **XSS protection** with safe text insertion
- **Session persistence** via localStorage

### User Experience Flow
1. **Welcome**: Personalized greeting with quick actions
2. **Browse**: Product cards with filtering and search
3. **Appointment**: Progressive data collection
4. **Directions**: Location-aware navigation
5. **FAQ**: Contextual knowledge base responses
6. **Handoff**: Multi-channel human escalation

## 🤖 n8n Workflow Details

### Main Chat Workflow
- **Webhook Trigger**: Receives `{message, session}` from frontend
- **Input Normalization**: Extracts entities (name, budget, contact)
- **Intent Classification**: Advanced pattern matching with confidence scoring
- **Route Dispatcher**: Directs to specialized handlers
- **Response Merger**: Formats final JSON response

### Intent Handlers

#### 🛍️ Browse Handler
- Product filtering by category, budget, keywords
- Advanced search with tags and descriptions
- Contextual recommendations
- Shopping cart preparation

#### 📅 Appointment Handler
- Progressive information collection
- Smart scheduling based on urgency
- Contact preference detection
- Confirmation workflows

#### 🗺️ Directions Handler
- Geolocation integration
- Google Maps link generation
- Store hours and contact info
- Location-based personalization

#### ❓ FAQ Handler
- Knowledge base lookup
- Category-specific responses
- Policy information (hours, returns, care, materials)
- Context-aware follow-ups

#### 👤 Handoff Handler
- Multi-channel escalation
- Contact preference routing
- CRM ticket creation ready
- Personalized handoff messages

## 🔧 Configuration

### Environment Variables
```bash
N8N_WEBHOOK=https://your-n8n-instance.com/webhook/chat
PORT=3000
```

### Customization Points

#### Product Catalog
Edit the catalog array in the Browse Handler function node to add/modify products:
```javascript
const catalog = [
  {
    title: 'Your Product Name',
    price: 100000,
    image: 'https://your-image-url.com/image.jpg',
    url: 'https://your-product-page.com',
    tags: ['category', 'material', 'style'],
    category: 'rings'
  }
];
```

#### Contact Information
Update contact details in the Handoff Handler:
```javascript
const whatsappNumber = "919999999999"; // Your WhatsApp Business number
const phoneNumber = "+91 99999 99999"; // Your showroom number
const emailAddress = "hello@rose1981.com"; // Your contact email
```

#### Store Information
Modify showroom details in the Directions Handler:
```javascript
const showroomName = "Rose Showroom";
const showroomAddress = "Your actual address";
const storeHours = "Tue–Sun, 11:00 AM – 7:00 PM";
```

## 📊 Data Contract

### Request Format
```json
{
  "message": "Show me diamond rings under 5 lakhs",
  "session": {
    "name": "John Doe",
    "intent": "browse",
    "budget": 500000,
    "location": {"lat": 19.0760, "lng": 72.8777},
    "preferredContact": "john@email.com"
  }
}
```

### Response Format
```json
{
  "reply": "Here are beautiful diamond rings within your budget:",
  "cards": [
    {
      "title": "Classic Diamond Ring",
      "price": "₹ 4,50,000",
      "image": "https://image-url.jpg",
      "url": "https://product-page.com"
    }
  ],
  "quickReplies": ["Book appointment", "Get directions"],
  "ctas": [
    {
      "label": "WhatsApp Chat",
      "url": "https://wa.me/919999999999"
    }
  ],
  "sessionUpdate": {
    "intent": "browse",
    "lastCategory": "rings",
    "viewedProducts": 3
  },
  "error": null
}
```

## 🚀 Deployment

### Vercel/Netlify
1. Add `N8N_WEBHOOK` environment variable
2. Deploy the repository
3. Ensure your n8n instance has proper CORS headers

### Traditional Hosting
1. Set up Node.js environment
2. Configure reverse proxy (nginx/Apache)
3. Set environment variables
4. Run `npm start`

### n8n Cloud/Self-hosted
1. Import the workflow JSON
2. Configure any external API endpoints
3. Test webhook connectivity
4. Monitor execution logs

## 🔒 Security Considerations

- **XSS Protection**: All user inputs are safely inserted using `textContent`
- **CORS Headers**: Properly configured for cross-origin requests
- **Input Validation**: Server-side validation of all incoming data
- **Session Security**: No sensitive data in localStorage
- **API Rate Limiting**: Consider implementing request throttling

## 🧪 Testing

### Manual Testing Scenarios
1. **Browse Flow**: "Show me rings under 2 lakhs"
2. **Appointment Flow**: "I want to book an appointment tomorrow"
3. **Directions Flow**: "How do I get to your showroom?"
4. **FAQ Flow**: "What are your store hours?"
5. **Handoff Flow**: "I want to speak to someone"

### API Testing
```bash
# Test the webhook directly
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me rings",
    "session": {}
  }'
```

## 🔮 Future Enhancements

- **Shopify Integration**: Real-time product catalog
- **CRM Integration**: Automated lead capture
- **Payment Gateway**: Direct checkout functionality
- **AI Enhancement**: OpenAI/Claude integration for natural responses
- **Analytics**: Conversation tracking and insights
- **Multi-language**: Hindi and regional language support
- **Voice Interface**: Voice message support
- **Live Chat**: Seamless handoff to human agents

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Test your changes thoroughly
4. Submit a pull request with clear description

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 💎 About Rose

Rose is a premier jewelry showroom specializing in fine diamonds, precious gemstones, and bespoke jewelry design. Visit us at [rose1981.com](https://rose1981.com) for our complete collection.

---

**Built with ❤️ for Rose Jewelry**