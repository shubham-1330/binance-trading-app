# Binance Trading Application

A modern full-stack trading application built with React and Python FastAPI that integrates with the Binance API for real-time market data and order management.

## Features

### Frontend

- **Real-time Trading Charts** - Interactive charts with live market data streaming
- **Order Management** - Place and track trading orders with order history
- **Market Data Dashboard** - Monitor prices and market trends
- **Responsive UI** - Built with React + TypeScript and Tailwind CSS
- **System Logs** - View application logs and audit trails
- **Error Handling** - Comprehensive error boundaries and user feedback

### Backend

- **RESTful API** - Clean API endpoints for all trading operations
- **Binance Integration** - Real-time market data and trading capabilities
- **Database Support** - Persistent storage for orders, logs, and user data
- **Audit Logging** - Track all application activities
- **Health Monitoring** - System health and status endpoints
- **Middleware** - Authentication, logging, and request processing

## Tech Stack

### Frontend

- React 18+
- TypeScript
- Vite
- Tailwind CSS
- Zustand (State Management)
- Shadcn/ui Components

### Backend

- Python 3.10+
- FastAPI
- SQLAlchemy ORM
- Pydantic for data validation
- Binance API Client

## Project Structure

```
Binanace/
├── frontend/                 # React TypeScript application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand state management
│   │   └── types/           # TypeScript types
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.ts
│
└── backend/                  # Python FastAPI application
    ├── app/
    │   ├── main.py          # Application entry point
    │   ├── api/             # API routes
    │   ├── core/            # Configuration & middleware
    │   ├── models/          # Database models
    │   ├── schemas/         # Pydantic schemas
    │   ├── services/        # Business logic
    │   └── utils/           # Utility functions
    ├── pyproject.toml
    ├── requirements.txt
    └── logs/                # Application logs
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- npm or yarn
- Git

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Create a virtual environment:

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Configure environment variables (create `.env` file):

```bash
DATABASE_URL=sqlite:///./database.db
BINANCE_API_KEY=your_api_key
BINANCE_API_SECRET=your_api_secret
LOG_LEVEL=INFO
```

5. Run the application:

```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables (create `.env.local` file):

```bash
VITE_API_URL=http://localhost:8000
```

4. Run the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## API Documentation

Once the backend is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## Available Scripts

### Frontend

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

### Backend

```bash
uvicorn app.main:app --reload   # Development server
pytest                           # Run tests
```

## Key Endpoints

### Health Check

- `GET /api/v1/health` - Application health status

### Market Data

- `GET /api/v1/prices` - Current market prices

### Orders

- `GET /api/v1/orders` - List user orders
- `POST /api/v1/orders` - Place new order
- `GET /api/v1/orders/{order_id}` - Get order details

### Logs

- `GET /api/v1/logs` - Retrieve application logs

## Configuration

### Backend Configuration

Edit `backend/app/core/config.py` to customize:

- Database settings
- Binance API configuration
- Logging levels
- CORS settings

### Frontend Configuration

Edit `frontend/vite.config.ts` to customize:

- API base URL
- Build settings
- Environment variables

## Security Considerations

- Never commit `.env` files to version control
- Store API keys securely
- Use HTTPS in production
- Implement proper authentication/authorization
- Validate all user inputs
- Keep dependencies up to date

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Troubleshooting

### Backend won't start

- Verify Python version: `python --version`
- Check virtual environment is activated
- Ensure all dependencies are installed: `pip install -r requirements.txt`

### Frontend won't start

- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node version: `node --version`
- Verify VITE_API_URL environment variable

### API connection issues

- Ensure backend is running on correct port
- Check CORS settings in backend config
- Verify API URL in frontend `.env.local`

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions, please create an issue in the repository.

## Authors

- Your Name - Initial work

---

**Note**: Make sure to configure your Binance API credentials and adjust database settings before running in production.
