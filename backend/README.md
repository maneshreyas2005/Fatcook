# FATCOOK Backend API

Backend API for FATCOOK - Pure Vegetarian Multi-Cuisine Family Restaurant website.

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB 6+
- npm or yarn

### Installation

```bash
cd backend
npm install
```

### Environment Setup

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Required environment variables:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/fatcook
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@fatcook.in
ADMIN_PASSWORD=fatcook2024
```

### Database Seeding

```bash
npm run seed
```

This creates:
- Admin user (admin@fatcook.in / fatcook2024)
- Site settings
- Sample section images
- Sample festivals
- Sample discounts
- Sample reviews

### Development

```bash
npm run dev
```

Server runs at `http://localhost:5000`

### Production

```bash
npm start
```

## 📚 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/logout` | Admin logout |
| GET | `/api/auth/me` | Get current admin |
| PUT | `/api/auth/update-password` | Change password |
| PUT | `/api/auth/update-profile` | Update profile |

### Section Images
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/images/sections/:sectionId` | Public | Get images for section |
| GET | `/api/images/sections` | Public | Get all sections images |
| GET | `/api/images/admin/sections` | Admin | Get all images (paginated) |
| POST | `/api/images/admin/sections/upload` | Admin | Upload images |
| PUT | `/api/images/admin/sections/:id` | Admin | Update image |
| PUT | `/api/images/admin/sections/reorder` | Admin | Reorder images |
| DELETE | `/api/images/admin/sections/:id` | Admin | Delete image |
| DELETE | `/api/images/admin/sections/bulk` | Admin | Bulk delete |

### Festivals
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/festivals/active` | Public | Get active festivals |
| GET | `/api/festivals/published` | Public | Get all published festivals |
| GET | `/api/festivals` | Admin | Get all festivals (paginated) |
| GET | `/api/festivals/:id` | Admin | Get single festival |
| POST | `/api/festivals` | Admin | Create festival |
| PUT | `/api/festivals/:id` | Admin | Update festival |
| PATCH | `/api/festivals/:id/toggle-publish` | Admin | Toggle publish status |
| DELETE | `/api/festivals/:id` | Admin | Delete festival |
| DELETE | `/api/festivals` | Admin | Bulk delete |

### Discounts
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/discounts/active` | Public | Get active discounts |
| GET | `/api/discounts/published` | Public | Get all published discounts |
| GET | `/api/discounts/validate/:code` | Public | Validate discount code |
| GET | `/api/discounts` | Admin | Get all discounts (paginated) |
| GET | `/api/discounts/:id` | Admin | Get single discount |
| POST | `/api/discounts` | Admin | Create discount |
| PUT | `/api/discounts/:id` | Admin | Update discount |
| PATCH | `/api/discounts/:id/toggle-publish` | Admin | Toggle publish status |
| DELETE | `/api/discounts/:id` | Admin | Delete discount |
| DELETE | `/api/discounts` | Admin | Bulk delete |

### Reviews
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/reviews/published` | Public | Get published reviews |
| GET | `/api/reviews/stats` | Public | Get review statistics |
| POST | `/api/reviews` | Public | Submit review |
| GET | `/api/reviews` | Admin | Get all reviews (paginated) |
| GET | `/api/reviews/:id` | Admin | Get single review |
| PUT | `/api/reviews/:id` | Admin | Update review |
| PATCH | `/api/reviews/:id/toggle-publish` | Admin | Toggle publish status |
| PATCH | `/api/reviews/:id/toggle-featured` | Admin | Toggle featured status |
| POST | `/api/reviews/:id/response` | Admin | Add admin response |
| DELETE | `/api/reviews/:id` | Admin | Delete review |
| DELETE | `/api/reviews` | Admin | Bulk delete |

### Site Settings
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/settings` | Public | Get public settings |
| GET | `/api/settings/admin` | Admin | Get full settings |
| PUT | `/api/settings/admin` | Admin | Update settings |
| POST | `/api/settings/admin/reset` | Admin | Reset to defaults |
| GET | `/api/settings/admin/export` | Admin | Export settings |
| POST | `/api/settings/admin/import` | Admin | Import settings |

### Dashboard
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard/stats` | Admin | Get dashboard statistics |
| GET | `/api/dashboard/quick-stats` | Admin | Get quick stats for sidebar |

## 🔐 Authentication

### JWT Token
- Stored in httpOnly cookie
- Also accepted in Authorization header: `Bearer <token>`
- Expires in 7 days (configurable)

### Admin Roles
- `admin` - Standard admin access
- `superadmin` - Full access (can manage other admins)

## 📁 File Upload

### Supported Formats
- JPEG, PNG, WebP, GIF
- Max file size: 5MB (configurable)
- Max files per upload: 10

### Storage Structure
```
uploads/
├── sections/     # Section images
├── festivals/    # Festival images
├── reviews/      # Review images
└── temp/         # Temporary files
```

### File Access
Files served at: `http://localhost:5000/uploads/{folder}/{filename}`

## 🗄️ Database Models

### Admin
- name, email, password (hashed), role, isActive, lastLogin

### SectionImage
- sectionId, imageUrl, altText, caption, order, isActive, metadata

### Festival
- name, description, startDate, endDate, imageUrl, badgeColor, isPublished, priority

### Discount
- name, description, code, discountType, discountValue, minOrderAmount, validFrom, validUntil, applicableSections, isPublished

### Review
- customerName, customerEmail, rating, title, comment, tags, visitDate, isVerified, isPublished, isFeatured, adminResponse

### SiteSettings
- Restaurant info, contact, hours, social links, brand colors, features, SEO, maintenance mode

## 🛠️ Development

### Project Structure
```
src/
├── config/         # Database, app config
├── controllers/    # Route handlers
├── middleware/     # Auth, validation, upload, error handling
├── models/         # Mongoose models
├── routes/         # API routes
├── utils/          # Seeding, helpers
└── server.js       # Entry point
```

### Adding New Routes
1. Create controller in `controllers/`
2. Create routes in `routes/`
3. Register in `routes/index.js`
4. Add validation middleware as needed

## 🧪 Testing

```bash
# Health check
curl http://localhost:5000/api/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fatcook.in","password":"fatcook2024"}'
```

## 📦 Deployment

### Environment Variables
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://...
JWT_SECRET=strong-production-secret
CLIENT_URL=https://yourdomain.com
```

### Process Manager (PM2)
```bash
npm install -g pm2
pm2 start src/server.js --name fatcook-api
pm2 save
pm2 startup
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["node", "src/server.js"]
```

## 🔒 Security

- Helmet.js for HTTP headers
- CORS configured for client URL
- Rate limiting (add express-rate-limit)
- Input validation with express-validator
- JWT httpOnly cookies
- Password hashing with bcrypt (12 rounds)
- Account lockout after failed attempts

## 📝 License

MIT License - FATCOOK Restaurant