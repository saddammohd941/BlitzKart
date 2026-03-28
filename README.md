# BlitzKart — Lightning Fast Commerce Platform

<div align="center">
  <img src="public/favicon.svg" alt="BlitzKart Logo" width="80" height="80">
  
  **A modern e-commerce backend built on microservices architecture**
  
  ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
  ![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
  ![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
  ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
</div>

---

## 📋 Overview

BlitzKart is a fully functional e-commerce microservices backend demonstration featuring an interactive API tester, real-time service health monitoring, and a beautiful dark-themed UI. Built with React, TypeScript, and Tailwind CSS.

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌──────────────────┐
│             │     │                 │     │  User Service    │
│   Client    │────▶│   API Gateway   │────▶│  :3001           │
│             │     │   :3000         │     │  Auth • Profiles │
└─────────────┘     │                 │     └──────────────────┘
                    │  • Auth         │     
                    │  • Routing      │     ┌──────────────────┐
                    │  • Rate Limit   │────▶│  Product Service │
                    │  • Logging      │     │  :3002           │
                    │                 │     │  Catalog • Stock │
                    └─────────────────┘     └──────────────────┘
                                            
                                            ┌──────────────────┐
                                       ────▶│  Order Service   │
                                            │  :3003           │
                                            │  Orders • Cart   │
                                            └──────────────────┘
```

## 🚀 Features

### Microservices

#### 🔐 User Service (Port 3001)
- User registration and authentication
- JWT-style token management
- User profile CRUD operations
- Role-based access control (Admin/Customer)

#### 📦 Product Service (Port 3002)
- Product catalog management
- Category organization
- Inventory/stock tracking
- Search and filter capabilities

#### 🛒 Order Service (Port 3003)
- Order creation and management
- Stock validation on checkout
- Order status workflow (Pending → Confirmed → Shipped → Delivered)
- Order statistics and analytics

#### 🛡️ API Gateway (Port 3000)
- Centralized request routing
- Authentication middleware
- Rate limiting protection
- Request/response logging
- Service health aggregation

### Frontend Features

- **Interactive API Tester**: Test all endpoints with customizable parameters
- **Real-time Health Monitoring**: Live service status with latency metrics
- **Request Logs**: Track all API calls with timestamps and response times
- **Architecture Diagram**: Visual representation of the microservices
- **Authentication Flow**: Login/Register with session management

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19 |
| **Language** | TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS v4 |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **Fonts** | Plus Jakarta Sans, JetBrains Mono |

## 📁 Project Structure

```
blitzkart/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ApiTester.tsx        # Interactive API testing interface
│   │   ├── ArchitectureDiagram.tsx
│   │   ├── LoginForm.tsx        # Authentication UI
│   │   ├── RequestLogs.tsx      # API request history
│   │   └── ServiceCard.tsx      # Service health display
│   ├── hooks/
│   │   └── useApi.ts            # Custom hooks for API calls
│   ├── services/
│   │   ├── apiGateway.ts        # Gateway routing & middleware
│   │   ├── orderService.ts      # Order management logic
│   │   ├── productService.ts    # Product catalog logic
│   │   └── userService.ts       # User authentication logic
│   ├── types/
│   │   └── index.ts             # TypeScript interfaces
│   ├── App.tsx                  # Main application component
│   ├── index.css                # Global styles & Tailwind config
│   └── main.tsx                 # Application entry point
├── index.html
├── package.json
├── tsconfig.json
└── README.md
```

## 🚦 API Endpoints

### User Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/users/register` | Create new account | ❌ |
| POST | `/users/login` | Authenticate user | ❌ |
| GET | `/users/list` | List all users | 🔒 Admin |
| GET | `/users/:id` | Get user details | 🔒 |
| PUT | `/users/:id` | Update user | 🔒 |
| DELETE | `/users/:id` | Delete user | 🔒 Admin |

### Product Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/products/list` | List products (paginated) | ❌ |
| GET | `/products/:id` | Get product details | ❌ |
| GET | `/products/categories` | List categories | ❌ |
| POST | `/products/create` | Create product | 🔒 Admin |
| PUT | `/products/:id` | Update product | 🔒 Admin |
| DELETE | `/products/:id` | Delete product | 🔒 Admin |

### Order Service

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/orders/create` | Place new order | 🔒 |
| GET | `/orders/list` | List user orders | 🔒 |
| GET | `/orders/:id` | Get order details | 🔒 |
| PUT | `/orders/:id/status` | Update order status | 🔒 Admin |
| POST | `/orders/:id/cancel` | Cancel order | 🔒 |
| GET | `/orders/stats` | Order statistics | 🔒 Admin |

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@example.com | admin123 |
| **Customer** | john@example.com | password123 |
| **Customer** | jane@example.com | password123 |

## 💻 Local Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/blitzkart.git

# Navigate to project directory
cd blitzkart

# Install dependencies
npm install

# Start development server
npm run dev
```

### Build for Production

```bash
# Create production build
npm run build

# Preview production build
npm run preview
```

## 📊 Sample Data

The application comes pre-loaded with sample data:

**Products:**
- Wireless Headphones ($299.99)
- Mechanical Keyboard ($149.99)
- Running Shoes ($129.99)
- Smart Watch ($249.99)
- Laptop Backpack ($79.99)
- Coffee Maker ($89.99)

**Categories:**
- Electronics
- Sports
- Accessories
- Home

## 🎨 Design System

### Colors

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#f59e0b` | Amber - Buttons, accents |
| Secondary | `#f97316` | Orange - Gradients, highlights |
| Background | `#0d0d1a` | Dark navy - Main background |
| Surface | `#1e293b` | Slate - Cards, inputs |
| Success | `#10b981` | Emerald - Health status |
| Error | `#ef4444` | Red - Errors, warnings |

### Typography

- **Headings**: Plus Jakarta Sans (700, 800)
- **Body**: Plus Jakarta Sans (400, 500, 600)
- **Code/Mono**: JetBrains Mono (400, 500)

## 🔄 Order Status Flow

```
┌─────────┐    ┌───────────┐    ┌─────────┐    ┌───────────┐
│ Pending │───▶│ Confirmed │───▶│ Shipped │───▶│ Delivered │
└─────────┘    └───────────┘    └─────────┘    └───────────┘
     │              │
     │              │
     ▼              ▼
┌───────────────────────┐
│      Cancelled        │
└───────────────────────┘
```

## 🛡️ Security Features

- **Token-based Authentication**: Secure session management
- **Role-based Access Control**: Admin vs Customer permissions
- **Rate Limiting**: Protection against API abuse
- **Input Validation**: Request parameter validation
- **Stock Validation**: Prevents overselling

## 📈 Future Enhancements

- [ ] Real database integration (PostgreSQL)
- [ ] Redis caching layer
- [ ] Message queue (RabbitMQ/Kafka)
- [ ] Payment gateway integration
- [ ] Email notifications
- [ ] Product reviews & ratings
- [ ] Wishlist functionality
- [ ] Coupon/discount system
- [ ] Real-time order tracking
- [ ] Admin dashboard analytics

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <strong>BlitzKart</strong> — Where Speed Meets Shopping ⚡
  <br><br>
  Built with ❤️ using React, TypeScript & Tailwind CSS
</div>
