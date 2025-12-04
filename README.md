# 🕉️ ISKCON Bhopal Sankirtan App

Full-stack web application for ISKCON Bhopal temple management and devotee engagement.

## 📋 Features

- 📱 **Prasadam Coupon System** - Generate QR code coupons with geofencing
- 🙏 **Daily Darshan Gallery** - View daily temple darshan images
- 📖 **Bhagavad Gita** - All 700 shlokas with audio
- 📚 **Books Library** - Srila Prabhupada & Bhakti Vikasa Swami Maharaj books
- 🎪 **Event Management** - Temple events and festival calendar
- 🏠 **Sankirtan Requests** - Request home programs
- 🎥 **Daily Lectures** - YouTube video integration
- 💰 **Donations** - Integrated payment system
- 👥 **Admin Panel** - Comprehensive management dashboard

## 🛠️ Tech Stack

### Frontend
- React 19 + TypeScript
- Vite (Build tool)
- Tailwind CSS
- React Router
- Axios
- Zustand (State management)
- React Query

### Backend
- Node.js + Express
- TypeScript
- MongoDB + Mongoose
- JWT Authentication
- Cloudinary (Storage & Notifications)
- Razorpay (Payments)
- Twilio (SMS/OTP)

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB 7+
- npm or yarn

### Installation

1. **Clone the repository**
```bash
   git clone <repository-url>
   cd ISKCON_Bhopal
```

2. **Install Frontend Dependencies**
```bash
   cd frontend
   npm install
```

3. **Install Backend Dependencies**
```bash
   cd ../backend
   npm install
```

4. **Configure Environment Variables**
   
   Backend (.env):
```bash
   cd backend
   cp .env.example .env
   # Edit .env with your credentials
```
   
   Frontend (.env.local):
```bash
   cd ../frontend
   cp .env.example .env.local
   # Edit .env.local with your API URL
```

5. **Start MongoDB**
```bash
   # Make sure MongoDB is running
   mongod
```

6. **Seed Database (Optional)**
```bash
   cd backend
   npm run seed:all
```

7. **Start Development Servers**
   
   Terminal 1 - Backend:
```bash
   cd backend
   npm run dev
```
   
   Terminal 2 - Frontend:
```bash
   cd frontend
   npm run dev
```

8. **Open Browser**
```
   http://localhost:5173
```

## 📁 Project Structure
```
ISKCON_Bhopal/
├── frontend/          # React application
│   ├── src/
│   │   ├── pages/     # Page components
│   │   ├── components/# Reusable components
│   │   ├── services/  # API services
│   │   └── utils/     # Helper functions
│   └── public/        # Static assets
│
├── backend/           # Express API
│   ├── src/
│   │   ├── models/    # MongoDB models
│   │   ├── controllers/# Route controllers
│   │   ├── routes/    # API routes
│   │   ├── services/  # Business logic
│   │   └── middleware/# Auth & validation
│   └── uploads/       # File uploads
│
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/send-otp` - Send OTP
- `POST /api/auth/verify-otp` - Verify OTP & Login
- `POST /api/auth/register` - Complete registration

### Coupons
- `GET /api/coupons` - Get user coupons
- `POST /api/coupons/generate` - Generate new coupon
- `POST /api/coupons/scan` - Scan QR code (Admin)

### Darshan
- `GET /api/darshan` - Get daily darshan
- `POST /api/darshan/upload` - Upload images (Admin)

### Events
- `GET /api/events` - Get upcoming events
- `GET /api/events/calendar` - Monthly calendar

## 👨‍💼 Admin Roles

1. **Super Admin** - Full access to all features
2. **Admin** - Upload darshan & lectures, manage coupons
3. **Sub-Admin** - Scan coupons only

## 🌐 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy 'dist' folder
```

### Backend (Heroku/Railway)
```bash
cd backend
npm run build
# Deploy with Procfile
```

## 📝 License

MIT License

## 🙏 Contact

ISKCON Bhopal
- Website: [iskconbhopal.com](https://iskconbhopal.com)
- Email: info@iskconbhopal.com
- Phone: +91 XXXXXXXXXX

---

**Hare Krishna!** ��
