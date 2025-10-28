# TechHaven PC Hardware Store

A modern PC hardware store with an AI-powered voice assistant that helps customers find components, check compatibility, and build their perfect PC. The application features real-time voice interaction through LiveKit integration and comprehensive PC building assistance.

## Features

- **Product Catalog**: Browse CPUs, GPUs, motherboards, RAM, storage, PSUs, cases, and coolers
- **AI Voice Assistant**: Powered by Gemini Live API with LiveKit real-time communication
  - Navigate the store and open products
  - Add items to cart via voice commands
  - Check component compatibility in real-time
  - Recommend complete PC builds based on budget and use case
  - Search and filter products using natural language
- **Compatibility Checking**: Real-time validation of component compatibility with detailed error reporting
- **Build Recommendations**: AI-suggested builds for gaming, workstation, or general use
- **Shopping Cart**: Persistent cart with local storage and voice management
- **Responsive Design**: Modern Material-UI interface that works on desktop and mobile devices
- **Real-time Communication**: LiveKit-powered voice chat with bidirectional RPC communication

## Tech Stack

### Backend
- **FastAPI**: Modern Python web framework with automatic API documentation
- **LiveKit**: Real-time voice communication and WebRTC infrastructure
- **Gemini**: Live API powered voice assistant with function calling capabilities
- **Python 3.12+**: Latest Python features and performance improvements
- **Pydantic**: Data validation and serialization
- **Uvicorn**: ASGI server for production deployment

### Frontend
- **React 19**: Latest React with concurrent features
- **Vite**: Fast build tool and development server
- **React Router v7**: Modern routing with data loading
- **Material-UI (MUI)**: Professional component library
- **LiveKit Components**: Pre-built voice chat components
- **Context API**: State management for cart and build tracking
- **CSS3**: Custom styling with modern features

## Installation

### Prerequisites
- Python 3.12 or higher
- Node.js 16 or higher
- LiveKit server (cloud or self-hosted)
- Google API key
- OpenAI API key

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment:
```bash
python -m venv venv
```

3. Activate the virtual environment:
- Windows: `venv\Scripts\activate`
- macOS/Linux: `source venv/bin/activate`

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Create a `.env` file with your credentials:
```env
GEMINI_API_KEY= your-gemini-api-key
LIVE_MODEL_NAME="gemini-2.5-flash-native-audio-preview-09-2025"
OPENAI_API_KEY=your-openai-api-key
LIVEKIT_API_KEY=your-livekit-api-key
LIVEKIT_API_SECRET=your-livekit-api-secret
LIVEKIT_URL=your-livekit-server-url
API_BASE_URL=http://localhost:8090
```

6. Start the backend services:
```bash
# Terminal 1: Start the voice agent
python agent.py

# Terminal 2: Start the API server
uvicorn main_api:app --reload --port 8090
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file:
```env
VITE_API_BASE_URL=http://localhost:8090
VITE_LIVEKIT_URL=your-livekit-server-url
```

4. Start the development server:
```bash
npm run dev
```

5. Open http://localhost:5173 in your browser

## Usage

### Voice Assistant Commands

The AI assistant (TechBot) understands natural language and can perform complex actions:

**Navigation & Search:**
- "Show me gaming GPUs under $600"
- "Find RTX 4070 graphics cards"
- "Go to the products page"
- "Open the Ryzen 5 7600 product page"

**Shopping & Cart Management:**
- "Add the RTX 4070 to my cart"
- "Show me what's in my cart"
- "Remove the motherboard from my cart"

**PC Building & Compatibility:**
- "I want to build a gaming PC for $1500"
- "Check if my selected parts are compatible"
- "What motherboard works with the Ryzen 5 7600?"
- "Recommend a workstation build for $2000"

**Product Information:**
- "Tell me about this CPU"
- "What are the specifications?"
- "Is this compatible with my build?"

### API Endpoints

#### Products
- `GET /api/products` - List all products with advanced filtering
- `GET /api/products/{id}` - Get detailed product information
- `GET /api/products/types/list` - List available product types
- `GET /api/products/brands/list` - List available brands

#### Voice Communication
- `POST /api/voice/getToken` - Generate LiveKit access token for voice chat

#### Compatibility & Builds
- `POST /api/products/compatibility/check` - Check component compatibility
- `POST /api/products/build/recommend` - Get AI-powered build recommendations

## Project Structure

```
├── backend/
│   ├── agent.py                      # Voice agent entry point
│   ├── main_api.py                   # FastAPI application with CORS
│   ├── pyproject.toml                # Python project configuration
│   ├── requirements.txt              # Python dependencies
│   ├── routes/
│   │   ├── products_router.py        # Product API endpoints
│   │   └── voice_router.py           # Voice token generation
│   ├── voice_agent/
│   │   └── utils/
│   │       ├── hardware_store_agent.py  # Main voice agent logic
│   │       ├── compatibility.py         # Component compatibility rules
│   │       ├── build_recommender.py     # AI build recommendation engine
│   │       ├── session.py              # Agent session management
│   │       ├── report_writer.py        # Session reporting
│   │       ├── load_prompt.py           # Prompt loading utilities
│   │       └── load_info.py            # Product data loading
│   └── assets/
│       ├── products/
│       │   └── catalog.json           # Complete product catalog
│       └── prompts/
│           └── voice_agent_prompt.txt # AI assistant personality & instructions
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ProductsDirectory.jsx    # Product listing with filters
│   │   │   ├── ProductDetail.jsx        # Detailed product view
│   │   │   ├── CartDrawer.jsx           # Shopping cart interface
│   │   │   ├── Navigation.jsx            # Main navigation bar
│   │   │   ├── HomePage.jsx             # Landing page
│   │   │   ├── FloatingVoiceChat.jsx    # Voice chat interface
│   │   │   ├── VoiceAgentConnector.jsx  # LiveKit integration
│   │   │   └── VoiceAssistantControlBar.jsx # Voice controls
│   │   ├── context/
│   │   │   ├── CartContext.jsx          # Cart state management
│   │   │   └── BuildContext.jsx         # PC build state tracking
│   │   ├── services/
│   │   │   └── api.js                   # API client with error handling
│   │   ├── config/
│   │   │   └── livekit.js               # LiveKit configuration
│   │   └── App.jsx                      # Main application component
│   ├── public/images/                  # Product images organized by category
│   ├── package.json                    # Node.js dependencies
│   └── vite.config.js                  # Vite configuration with proxy
│
└── README.md
```

