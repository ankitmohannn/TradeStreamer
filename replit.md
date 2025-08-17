# Overview

Trade2Options is a comprehensive algorithmic trading dashboard that connects Pine Script strategies with real-time market execution. The application enables users to create, manage, and deploy trading strategies for various financial instruments including Indian indices (NIFTY50, BANKNIFTY), commodities (Gold, Crude Oil), and cryptocurrencies (Bitcoin). The platform features an integrated Pine Script editor, real-time charting with technical indicators, automated trade execution, and comprehensive portfolio tracking.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side is built using React 18 with TypeScript, implementing a modern component-based architecture. The application uses Vite as the build tool for fast development and optimized production builds. State management is handled through TanStack Query for server state and React hooks for local state. The UI framework is based on shadcn/ui components built on top of Radix UI primitives, styled with Tailwind CSS using a custom design system with CSS variables for theming.

The routing system uses Wouter for lightweight client-side navigation. The application implements a responsive design with mobile-first approach, featuring a collapsible sidebar for navigation and mobile-optimized layouts.

## Backend Architecture
The server is built on Express.js with TypeScript, following a RESTful API design pattern. The application uses a layered architecture separating concerns between routes, business logic (storage layer), and data access. Error handling is centralized with custom middleware for consistent error responses.

The server implements session-based authentication using Replit's OpenID Connect (OIDC) integration. Sessions are stored in PostgreSQL using connect-pg-simple for persistence across server restarts.

## Database Design
The application uses PostgreSQL as the primary database with Drizzle ORM for type-safe database interactions. The schema includes:

- **Users table**: Stores user profiles with Replit authentication integration
- **Sessions table**: Manages user sessions for authentication persistence
- **Pine Scripts table**: Stores trading strategies with code, assigned indices, and activation status
- **Trades table**: Records all executed trades with comprehensive metadata
- **Positions table**: Tracks active and historical trading positions

The database uses UUID primary keys and proper foreign key relationships. Timestamps are automatically managed for audit trails.

## Authentication System
Authentication is handled through Replit's OIDC provider using Passport.js strategy. The system implements:

- Automatic user registration on first login
- Session-based authentication with PostgreSQL storage
- Protected API routes with middleware validation
- Graceful handling of expired sessions with automatic redirection

## Trading Engine Integration
The application is designed to integrate with multiple broker APIs (currently configured for Dhan) through a standardized interface. The trading panel supports:

- Real-time order placement for futures and options
- Position management and tracking
- P&L calculation and display
- Risk management through quantity controls

## Pine Script Integration
The platform features a built-in Pine Script editor with:

- Syntax highlighting and code completion
- Strategy assignment to specific market indices
- Code persistence and version management
- Integration hooks for webhook-based strategy execution

## External Dependencies

- **Neon Database**: PostgreSQL hosting service for data persistence
- **Replit Authentication**: OIDC provider for user authentication and authorization
- **Radix UI**: Accessible component primitives for UI development
- **TanStack Query**: Server state management and caching
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Drizzle ORM**: Type-safe database toolkit for PostgreSQL interactions
- **Express.js**: Web application framework for the backend API
- **Vite**: Modern build tool for frontend development and optimization

The application is configured to work within the Replit environment with specific plugins for development experience enhancement and error handling.

## Recent Changes (August 14, 2025)

### News System Implementation
- **News Page**: Added comprehensive news section with real-time market news display
- **Navigation**: Integrated News link in top menu bar navigation
- **API Endpoints**: 
  - `/api/news` - General news with category filtering and search
  - `/api/market-news` - Market-specific news for home page display
- **Features**: 
  - CPI data column display on news articles
  - Real-time polling every minute for latest news
  - Category filtering (Business, Technology, General)
  - Search functionality for news articles
  - Market-focused news section on home page
- **UI Components**: News cards with source, CPI data, timestamps, and responsive design

### Chart Strategies Enhancement
- **Multi-Asset Support**: Extended chart strategies section to support all trading assets (NIFTY50, BANKNIFTY, FINNIFTY, GOLD, CRUDEOIL, BITCOIN)
- **Asset Selection**: Added visual asset selection buttons in backtesting tab for easy switching between different markets
- **Strategy Display**: All user strategies now show for every selected asset, enabling comprehensive backtesting across all markets
- **Improved UI**: Enhanced chart strategies panel with better strategy cards, asset-specific labeling, and streamlined backtesting controls

### Subscription Management System
- **Subscription Page**: Added comprehensive subscription management interface with three pricing tiers
- **Pricing Plans**: 
  - Monthly: ₹4,999
  - 6-Month: ₹26,994 (10% discount from ₹29,994)
  - Annual: ₹50,991 (15% discount from ₹59,988)
- **Features**: Plan comparison table, FAQ section, responsive design with modern pricing cards
- **Navigation**: Integrated subscription page into main application routing and profile dropdown menu
- **Profile Integration**: Added subscription plans link to user profile dropdown with Crown icon
- **UI Components**: Interactive plan selection, feature comparison, and payment preparation interface

### Strategy Creation and Management Workflow
- **Strategy Creation Flow**: Documented complete workflow for creating strategies for specific indices
- **Asset-Specific Strategies**: Clarified how strategies work with all assets (NIFTY50, BANKNIFTY, FINNIFTY, GOLD, CRUDEOIL, BITCOIN)
- **Strategy Management**: All user strategies now display for every asset in Chart & Backtesting section
- **Workflow Documentation**: Created comprehensive STRATEGY_WORKFLOW.md with step-by-step instructions

### Enhanced Subscription Page with Legal Disclaimer
- **Professional Disclaimer Section**: Added polished, catchy, and subtle disclaimer integrated into subscription page
- **Visual Design**: Four-card grid layout with color-coded icons for different disclaimer aspects
- **Key Elements**: 
  - Educational platform notice with research-focused messaging
  - Platform access clarification separating service from trading outcomes
  - Service reliability guarantee with clear refund conditions
  - Market risk disclaimer emphasizing inherent investment risks
- **User Experience**: Positioned strategically after FAQ section, using gradient background and professional typography
- **Legal Compliance**: Covers educational purpose, simulated results, platform access terms, and refund conditions

### Air-Tight Privacy Policy Integration
- **Comprehensive Privacy Section**: Added detailed, legally compliant privacy policy alongside disclaimer on subscription page
- **Professional Design**: Emerald-themed gradient background with four-card grid layout and color-coded security icons
- **Complete Coverage**: 
  - Data collection transparency (email, analytics, preferences only)
  - Security standards (AES-256 encryption, no broker credential storage)
  - Strict no-data-sale policy with third-party protection guarantees
  - User rights (data export, deletion, modification capabilities)
- **Regulatory Compliance**: Full GDPR and CCPA compliance with explicit consent requirements
- **Security Focus**: Industry-standard encryption, data minimization principles, and transparent cookie usage
- **User Control**: Emphasizes user ownership of data and API keys with complete control mechanisms

### Separate Legal Pages Implementation  
- **Dedicated Routes**: Created separate `/terms` and `/privacy` routes for comprehensive legal content
- **Navigation Integration**: Added Terms & Conditions and Privacy Policy items to user dropdown menu
- **Professional Design**: Full-page legal documents with detailed sections, color-coded icons, and comprehensive coverage
- **Legal Content**: 
  - Terms page covers platform nature, liability limitations, service violations, and enforcement policies
  - Privacy page includes data collection, security standards, third-party policies, user rights, and regulatory compliance
- **Subscription Page Cleanup**: Removed embedded legal sections from subscription page to maintain focus on pricing and plans
- **User Experience**: Seamless access to legal documents through profile dropdown with FileText and Shield icons

### SEBI Compliance Modal Implementation
- **Mandatory Disclosure**: Added SEBI-required risk disclosure modal that appears once after user login
- **Risk Statistics Display**: Shows official SEBI study findings including 90% trader loss rate and average ₹50,000 losses
- **Compliance Requirements**: Modal requires checkbox acceptance of terms before allowing platform access
- **User-Specific Tracking**: Uses localStorage with user ID to ensure modal shows only once per user
- **Professional Design**: Clean typography with gray-scale color scheme, no visual highlights, minimal design with symmetrical layout
- **Authentication Integration**: Modal automatically appears after successful login for new users or those who haven't accepted terms
- **Regulatory Compliance**: Meets SEBI mandates for derivatives trading platform disclosure requirements

### Real-Time Market Data System (August 17, 2025)
- **Centralized Data Service**: Implemented comprehensive market data service integrating external APIs for authentic price feeds
- **Real-Time Updates**: All market data updates every 3-5 seconds with automatic polling and visibility-based optimization
- **Consistent State Management**: Replaced all mock/random data with centralized React Query-based hooks ensuring data consistency
- **Multi-Asset Support**: Live price feeds for NIFTY50, BANKNIFTY, FINNIFTY, GOLD, CRUDEOIL, and BITCOIN from authentic sources
- **Performance Optimization**: Intelligent polling that pauses during tab invisibility and resumes on focus
- **Error Handling**: Robust retry logic with exponential backoff and proper error states for API failures
- **Component Integration**: Updated chart-area, trading-panel, home page, and all market display components to use centralized data
- **Data Integrity**: Eliminated all hardcoded prices and mock data ensuring authentic market information throughout application
- **Correct Symbol Mapping**: Fixed symbols to use authentic sources - Gold (XAU/USD), Bitcoin (BTC/USD), Indian Crude Oil Futures (CRUDEOIL1!)
- **Price Synchronization**: Enhanced React component price display sync with TradingView charts through optimized polling, forced refetch mechanisms, and manual refresh controls
- **Query Optimization**: Improved React Query configuration with reduced stale time, refetch on focus, and exact query targeting for better consistency
- **User Controls**: Added manual refresh button for price data to ensure chart and component price alignment

### Custom Trading Terminal Implementation (August 17, 2025)
- **Week 1 Terminal Core**: Implemented comprehensive custom trading terminal using TradingView Lightweight Charts
- **Terminal Components**: Created modular terminal architecture with chart, toolbar, trade panel, and data service
- **Real-Time Integration**: Connected terminal with existing market data system for authentic price feeds
- **Toggle Functionality**: Added Custom Terminal button to switch between TradingView, Signal Chart, and Custom Terminal
- **State Management**: Implemented Zustand store for terminal-specific state (symbol, timeframe, theme, indicators)
- **Trading Interface**: Built professional trade panel with order placement UI (BUY/SELL, MKT/LMT orders)
- **Technical Tools**: Added toolbar with timeframe switching, theme toggle, and technical indicator controls
- **Chart Features**: Candlestick chart with zoom/pan, real-time updates, and customizable appearance
- **Resizable Layout**: Implemented resizable panels for optimal workspace organization