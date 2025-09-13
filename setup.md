# Rose Concierge Chatbot - Setup Guide

## 🚀 Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Setup n8n (Choose one option)

#### Option A: n8n Cloud (Recommended)
1. Sign up at [n8n.cloud](https://n8n.cloud)
2. Create a new workflow
3. Import `n8n_rose_main_chat_workflow.json`
4. Activate the workflow
5. Copy the webhook URL

#### Option B: Local n8n
```bash
# Install n8n globally
npm install -g n8n

# Start n8n (opens at http://localhost:5678)
n8n start

# Import the workflow file via the UI
# Navigate to: Import from File → n8n_rose_main_chat_workflow.json
```

### Step 3: Configure Webhook URL
```bash
# Edit .env file
N8N_WEBHOOK=YOUR_WEBHOOK_URL_HERE
```

### Step 4: Start the Chat Server
```bash
npm run dev
```

🎉 **Visit http://localhost:3000 to test your chatbot!**

## 📋 Testing Checklist

Test these conversation flows:

- [ ] **Browse**: "Show me diamond rings under 5 lakhs"
- [ ] **Appointment**: "I want to book an appointment tomorrow"  
- [ ] **Directions**: "How do I get to your showroom?"
- [ ] **FAQ**: "What are your store hours?"
- [ ] **Handoff**: "I want to speak to someone"
- [ ] **Session**: Name persistence across conversations
- [ ] **Mobile**: Test on mobile device
- [ ] **Location**: Allow location for directions

## 🛠️ Troubleshooting

### Common Issues

**"Backend unavailable" error**
- Check n8n webhook URL is correct in .env
- Verify n8n workflow is activated
- Test webhook directly: `curl -X POST YOUR_WEBHOOK_URL -d '{"test": true}'`

**Styles not loading**
- Check CDN connections (Tailwind, AOS, Feather)
- Verify static files are served from /public

**Quick replies not working**
- Check browser console for JavaScript errors
- Verify event listeners are attached

**Mobile responsiveness issues**
- Test viewport meta tag
- Check Tailwind responsive classes

### Development Tips

**Debugging n8n workflow:**
1. Enable workflow logging in n8n
2. Check execution history
3. Add console.log in Function nodes
4. Test each node individually

**Frontend debugging:**
1. Open browser dev tools
2. Check Network tab for API calls
3. Monitor Console for errors
4. Test localStorage for session data

**API testing:**
```bash
# Test direct webhook call
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "hello",
    "session": {}
  }'
```

## 🚀 Production Deployment

### Vercel Deployment
1. Push code to GitHub
2. Connect Vercel to your repo
3. Add environment variable: `N8N_WEBHOOK`
4. Deploy

### n8n Production
- Use n8n Cloud or self-host n8n
- Ensure webhook is publicly accessible
- Configure proper CORS headers

### Domain & SSL
- Point your domain to the deployed app
- SSL is handled automatically by Vercel
- Update webhook URLs accordingly

## 🔧 Customization

### Brand Colors
Edit CSS variables in `public/index.html`:
```css
:root{
  --oxblood:#5C1E0E;    /* Primary brand color */
  --bg-blush:#FAF2F3;   /* Background */
  --paper:#FFF8F9;      /* Cards */
}
```

### Product Catalog
Edit the catalog array in n8n Browse Handler:
```javascript
const catalog = [
  {
    title: 'Your Product',
    price: 100000,
    image: 'image-url.jpg',
    tags: ['tag1', 'tag2']
  }
];
```

### Contact Information
Update in n8n Handoff Handler:
- WhatsApp number
- Phone number  
- Email address
- Store address

## 📊 Analytics & Monitoring

### Conversation Analytics
- Monitor n8n execution logs
- Track intent distribution
- Measure conversion rates
- User session patterns

### Performance Monitoring
- Response times
- Error rates
- Mobile usage
- Geographic distribution

### Business Metrics
- Appointment bookings
- Product interest
- FAQ usage
- Handoff rates

## 🔮 Next Steps

### Enhanced Features
- [ ] Shopify catalog integration
- [ ] Payment gateway
- [ ] CRM integration  
- [ ] Multi-language support
- [ ] Voice messages
- [ ] Live chat escalation

### AI Improvements  
- [ ] OpenAI/Claude API integration
- [ ] Sentiment analysis
- [ ] Dynamic responses
- [ ] Learning from conversations

**Need help?** Check the main README.md for detailed documentation or create an issue in the repository.