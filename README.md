# Gym Reservation Platform

A modern, credit-based gym session reservation platform with no monthly payments. Users can browse nearby gyms, purchase credits, and book individual sessions. Gym managers can create and manage their gyms and offer various session types.

## Features

### For Users
- Browse gyms near your location with interactive map
- Search gyms by address
- View gym details, amenities, and available sessions
- Purchase credits via Stripe payment integration
- Reserve gym sessions using credits
- Cancel reservations and get credits refunded
- View booking history and transaction records

### For Managers
- Register as a gym manager
- Add and manage multiple gym locations
- Create various session types (group, personal, class, open-gym)
- Set pricing in credits for each session
- Track session capacity and bookings

## Technology Stack

### Backend
- Node.js & Express.js
- MongoDB with Mongoose
- JWT Authentication
- Stripe for payments
- RESTful API architecture

### Frontend
- React 18 with Vite
- React Router for navigation
- Tailwind CSS for styling
- Leaflet & React-Leaflet for maps
- Stripe React for payment processing
- React Hot Toast for notifications

## Project Structure

```
gym-reservation-platform/
├── backend/
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Auth & other middleware
│   │   └── server.js       # Express server
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context providers
│   │   ├── services/       # API service functions
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- Stripe account for payment processing

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update the `.env` file with your credentials:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gym-reservation
JWT_SECRET=your_jwt_secret_key_here
STRIPE_SECRET_KEY=your_stripe_secret_key_here
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on http://localhost:5000

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file from the example:
```bash
cp .env.example .env
```

4. Update the `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key_here
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on http://localhost:3000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user/manager
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get user profile

### Gyms
- `GET /api/gyms` - Get all gyms
- `GET /api/gyms/nearby` - Get nearby gyms
- `GET /api/gyms/:id` - Get gym by ID
- `POST /api/gyms` - Create gym (Manager only)
- `PUT /api/gyms/:id` - Update gym (Manager only)
- `DELETE /api/gyms/:id` - Delete gym (Manager only)
- `GET /api/gyms/manager/my-gyms` - Get manager's gyms

### Sessions
- `GET /api/sessions` - Get all sessions
- `GET /api/sessions/:id` - Get session by ID
- `POST /api/sessions` - Create session (Manager only)
- `PUT /api/sessions/:id` - Update session (Manager only)
- `DELETE /api/sessions/:id` - Delete session (Manager only)

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/my-reservations` - Get user's reservations
- `POST /api/reservations/:id/cancel` - Cancel reservation

### Credits
- `GET /api/credits/packages` - Get credit packages
- `POST /api/credits/purchase` - Purchase credits
- `GET /api/credits/balance` - Get user's credit balance
- `GET /api/credits/transactions` - Get transaction history

## Database Models

### User
- Email, password (hashed), name
- Role (user/manager)
- Credits balance

### Gym
- Name, description, address
- Location coordinates (for geospatial queries)
- Manager reference
- Images, amenities, ratings

### Session
- Gym reference
- Title, description, date, time
- Credit cost, capacity, available slots
- Session type, instructor

### Reservation
- User, session, and gym references
- Credits used
- Status (confirmed/cancelled/completed)

### Transaction
- User reference
- Type (purchase/spend/refund)
- Credits amount
- Stripe payment ID (for purchases)

## Features in Detail

### Credit System
- Users purchase credits in packages:
  - 10 credits for $10
  - 25 credits for $20
  - 50 credits for $35
  - 100 credits for $60
- Credits are used to book sessions
- Cancelled reservations are automatically refunded

### Geolocation & Maps
- Uses OpenStreetMap for free mapping
- Geocoding via Nominatim API
- Search gyms by address
- Display gyms on interactive map
- Shows gym locations with markers and popups

### Payment Processing
- Secure Stripe integration
- Credit card payments
- Transaction history tracking
- Automatic credit allocation

## Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite dev server with hot reload
```

### Building for Production

Backend:
```bash
cd backend
npm start
```

Frontend:
```bash
cd frontend
npm run build
npm run preview
```

## Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Protected API routes
- Role-based access control
- CORS configuration
- Input validation

## Future Enhancements

- User reviews and ratings
- Gym image uploads
- Email notifications
- Mobile app
- Advanced search filters
- Favorite gyms
- Social features
- Membership plans
- Analytics dashboard for managers

## License

MIT

## Support

For issues and questions, please open an issue on the repository.
