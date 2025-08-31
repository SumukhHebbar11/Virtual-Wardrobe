# Virtual Wardrobe

A full-stack virtual wardrobe management application built with React and Node.js.

## Features

- **Wardrobe Management**: Add, edit, delete clothing items with images & metadata
- **Wear Tracking**: Log when items are worn, track wear count and last worn date
- **Laundry System**: Move clothes to/from laundry status
- **Statistics Dashboard**: Category breakdown, top 10 most worn items, monthly trends
- **Favourites**: Mark/unmark favourite clothes
- **Search & Filters**: Filter by category, status, favourite, keyword
- **Notes**: Add free text notes for each item
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

### Frontend

- React 18
- Vite (Build tool)
- TailwindCSS (Styling)
- React Router v6 (Routing)
- React Query (Data fetching)
- React Hook Form + Zod (Form validation)
- Recharts (Charts and graphs)
- Lucide React (Icons)

### Backend

- Node.js
- Express.js (Web framework)
- MongoDB (Database)
- Mongoose (ODM)
- JWT (Authentication)
- bcryptjs (Password hashing)
- Cloudinary (Image storage)
- Multer (File uploads)
- Zod (Validation)

## Project Structure

```
virtual-wardrobe/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── hooks/         # Custom hooks
│   │   ├── context/       # React context
│   │   ├── styles/        # CSS files
│   │   └── utils/         # Utility functions
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                # Node.js backend
│   ├── config/           # Database & Cloudinary configuration
│   ├── controllers/      # Route controllers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── middleware/      # Custom middleware
│   ├── server.js        # Entry point
│   ├── seed.js          # Database seeding
│   └── package.json
├── .env.example         # Environment variables template
└── README.md
```

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- Cloudinary account (optional, for image uploads)

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd virtual-wardrobe
   ```

2. **Set up environment variables**

   ```bash
   # Copy the example env file
   copy .env.example .env

   # Edit .env with your settings:
   # MONGO_URI=mongodb://localhost:27017/virtual-wardrobe
   # JWT_SECRET=your-super-secret-jwt-key-here
   # JWT_EXPIRE=30d
   # PORT=5001
   # CLIENT_URL=http://localhost:5173
   # CLOUDINARY_CLOUD_NAME=your-cloud-name (optional)
   # CLOUDINARY_API_KEY=your-api-key (optional)
   # CLOUDINARY_API_SECRET=your-api-secret (optional)
   ```

3. **Install server dependencies**

   ```bash
   cd server
   npm install
   ```

4. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Running the Application

1. **Start the backend server**

   ```bash
   cd server
   npm run dev
   ```

2. **Start the frontend development server**

   ```bash
   cd client
   npm run dev
   ```

3. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5001

### Seeding Sample Data

After registering a user, you can seed sample clothing items:

```bash
cd server
npm run seed
```

## Database Models

### ClothingItem

```javascript
{
  userId: ObjectId (required, ref: 'User')
  name: String (required)
  brand: String (optional)
  images: [{ url: String, publicId: String }]
  category: String (required, enum: ['top', 'bottom', 'outer', 'accessory', 'footwear'])
  fabric: String (optional)
  color: String (optional)
  size: String (optional)
  condition: String (enum: ['new', 'good', 'worn', 'damaged'])
  needsRepair: Boolean (default: false)
  keepOrDispose: String (enum: ['keep', 'dispose'])
  favourite: Boolean (default: false)
  purchaseDate: Date (optional)
  price: Number (optional)
  tags: [String] (optional)
  wearCount: Number (default: 0)
  lastWornAt: Date (optional)
  status: String (enum: ['wardrobe', 'laundry', 'disposed'])
  notes: String (optional)
  timestamps: true
}
```

### WearLog

```javascript
{
  userId: ObjectId (required, ref: 'User')
  clothingId: ObjectId (required, ref: 'ClothingItem')
  wornAt: Date (required, default: now)
  location: String (optional)
  event: String (optional)
  notes: String (optional)
  timestamps: true
}
```

### User

```javascript
{
  username: String (required, min: 3)
  email: String (required, unique, email format)
  password: String (required, min: 6, hashed)
  timestamps: true
}
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update user profile

### Clothing Items

- `GET /api/clothes` - Get clothing items with filters & pagination
- `POST /api/clothes` - Create new clothing item with images
- `GET /api/clothes/:id` - Get clothing item details with wear logs
- `PATCH /api/clothes/:id` - Update clothing item
- `DELETE /api/clothes/:id` - Delete clothing item and associated data
- `POST /api/clothes/:id/wear` - Log wearing an item
- `POST /api/clothes/:id/mark-laundry` - Update item status

### Statistics

- `GET /api/clothes/stats` - Get wardrobe statistics and analytics

## Features in Detail

### Wardrobe Management

- Add clothing items with multiple images (via Cloudinary)
- Categorize items (tops, bottoms, outerwear, accessories, footwear)
- Track physical properties (fabric, color, size, condition)
- Mark items as favourites
- Add personal notes
- Set purchase date and price

### Wear Tracking

- Log when items are worn
- Automatically increment wear count
- Track last worn date
- Optionally add location and event details
- Automatically move items to laundry after wearing

### Laundry System

- Items automatically go to laundry when worn
- Bulk select and mark items as clean
- Visual indicators for laundry status
- Return items to wardrobe when cleaned

### Statistics Dashboard

- Category distribution pie chart
- Top 10 most worn items bar chart
- Monthly wear trends line chart
- Summary statistics (total items, favourites, items in laundry, items needing repair)
- Wardrobe health metrics

### Search & Filtering

- Text search across item names, brands, colors, and tags
- Filter by category, status, and favourite status
- Real-time filtering with URL persistence
- Clear all filters option

## Development

### Available Scripts

**Frontend (client/)**

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

**Backend (server/)**

- `npm run dev` - Start with nodemon (auto-restart)
- `npm start` - Start production server
- `npm run seed` - Seed sample data

### Code Quality

- Performance optimized React components with proper memoization
- Form validation with Zod
- Error handling middleware
- Input sanitization
- Responsive design with Tailwind CSS
- Accessible components with keyboard navigation

## Deployment

### Frontend (Vercel)

1. Connect your repository to Vercel
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy

### Backend (Railway/Render/Heroku)

1. Set environment variables
2. Deploy the `server/` folder
3. Ensure MongoDB connection

### Environment Variables

Make sure to set the following environment variables in production:

- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Set to 'production'
- `CLIENT_URL` - Frontend URL for CORS
- Cloudinary credentials (if using image uploads)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details
