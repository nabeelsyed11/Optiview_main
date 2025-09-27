# OptiVue Backend

This is the backend for the OptiVue e-commerce platform, built with Node.js, Express, and MongoDB.

## Features

- User authentication (register, login, password reset)
- Product management (CRUD operations)
- Shopping cart functionality
- Order processing
- Payment integration (Stripe)
- Email notifications
- File uploads (Cloudinary)
- Admin dashboard
- API documentation (Swagger)

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or cloud)
- Cloudinary account (for image uploads)
- Stripe account (for payments)
- Mailtrap or SendGrid (for emails)

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/optivue.git
   cd optivue/backend
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn
   ```

3. Create a `.env` file in the root directory and add the following variables:
   ```env
   NODE_ENV=development
   PORT=5000
   
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/optivue
   
   # JWT
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=30d
   JWT_COOKIE_EXPIRE=30
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   
   # Stripe
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
   
   # Email (using Mailtrap for development)
   EMAIL_HOST=smtp.mailtrap.io
   EMAIL_PORT=2525
   EMAIL_USERNAME=your_mailtrap_username
   EMAIL_PASSWORD=your_mailtrap_password
   EMAIL_FROM=OptiVue <noreply@optivue.com>
   
   # Frontend URL (for email links)
   FRONTEND_URL=http://localhost:3000
   ```

4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

5. The server will be running at `http://localhost:5000`

## API Documentation

API documentation is available at `/api-docs` when running in development mode.

## Available Scripts

- `npm run dev` - Start the development server with hot-reload
- `npm start` - Start the production server
- `npm test` - Run tests
- `npm run lint` - Lint the code
- `npm run format` - Format the code with Prettier

## Project Structure

```
backend/
├── config/           # Configuration files
├── controllers/      # Route controllers
├── middleware/       # Custom middleware
├── models/           # Mongoose models
├── routes/           # API routes
├── utils/            # Utility functions
├── views/            # Email templates
├── .env              # Environment variables
├── .gitignore        # Git ignore file
├── package.json      # Project dependencies
└── server.js         # Application entry point
```

## Environment Variables

See `.env.example` for all available environment variables.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

Your Name - your.email@example.com

Project Link: [https://github.com/yourusername/optivue](https://github.com/yourusername/optivue)
