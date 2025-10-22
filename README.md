# CrazyPool

This advanced web application provides a comprehensive system for pool membership management, including swimming aptitude tests, personalized membership cards with holographic effects, and automated pool and locker assignments.

## 🌟 Features

- User authentication and registration
- Swimming aptitude quiz with 15 questions
- Automatic pool assignment based on swimming level and age
- Digital membership card with 3D/holographic effect
- Personalized locker assignment
- Admin dashboard with detailed statistics
- Pool and user management for administrators

## 🔧 Technologies

### Frontend
- Vue.js 3
- Vue Router
- TailwindCSS 4
- Axios
- QRCode for membership cards

### Backend
- Node.js
- Express.js
- MySQL database
- JSON Web Tokens (JWT) for authentication

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v18+)
- MySQL (v8+)
- npm or yarn

### Database Setup
1. Create a MySQL database:
```sql
CREATE DATABASE crazypool;
```

2. Import the database dump:
```bash
mysql -u your_username -p crazypool < database/crazypool_dump.sql
```

### Backend Setup
1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables by creating a `.env` file based on the provided example:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database credentials:
```
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=crazypool
```

5. Start the server:
```bash
npm run dev
```

The API server will be available at `http://localhost:3000`

### Frontend Setup
1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Configure the API URL in `.env`:
```bash
VITE_API_URL=http://localhost:3000/api
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 👥 User Accounts

After setup, you can login with the following demo account:

- **Admin User**
  - Username: `admin`
  - Password: `admin123`

Or you can register a new account through the registration page.

## 📱 Running the Complete Application

For convenience, you can run both the frontend and backend with a single command from the project root:

```bash
npm run dev
```

## 🚀 Deployment

### Local Deployment (Production Build)

1. Build the frontend:
```bash
cd client
npm run build
```

2. Set NODE_ENV to production in the server's .env:
```
NODE_ENV=production
```

3. Start the server in production mode:
```bash
cd server
npm start
```

### Remote Server Deployment

1. Clone the repository on your server:
```bash
git clone https://github.com/marc-alexis-com/CrazyPool.git
```

2. Follow the same setup steps as above for the database, backend and frontend.

3. Use a process manager like PM2 to keep the application running:
```bash
npm install -g pm2
cd server
pm2 start server.js --name CrazyPool
```

4. Set up a reverse proxy with Nginx or Apache to serve the static frontend files and proxy API requests to the Node.js server.