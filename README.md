# DevBlog 📝

A fullstack developer blog platform built with **Node.js**, **Express**, **MongoDB**, and **EJS** — using JWT-based authentication and REST API design.

---

## ✨ Features

- **JWT Authentication** — Secure register/login with `httpOnly` cookie-based tokens
- **Password Hashing** — bcrypt with 12 salt rounds
- **Blog CRUD** — Create, Read, Update, Delete posts (owner-only edit/delete)
- **Like / Unlike** — Toggle likes on any post
- **Comments** — Authenticated users can comment on posts
- **Search & Pagination** — Search posts by title/content, paginated results
- **User Profiles** — Public profile pages with post history
- **SSR Frontend** — EJS templates with full responsive UI

---

## 🏗️ Project Structure

```
devblog/
├── app.js                  # Express app setup
├── server.js               # Entry point
├── .env.example            # Environment variable template
├── config/
│   └── db.js               # MongoDB connection
├── controllers/
│   ├── authController.js   # Register, Login, Logout
│   ├── postController.js   # Post CRUD + likes/comments
│   └── userController.js   # Profile get/update
├── middlewares/
│   └── authMiddleware.js   # JWT protect, protectView, redirectIfLoggedIn
├── models/
│   ├── User.js             # User schema (name, email, password, bio, avatar)
│   └── Post.js             # Post schema (title, content, author ref, likes, comments)
├── routes/
│   ├── authRoutes.js       # /api/auth/*
│   ├── postRoutes.js       # /api/posts/*
│   ├── userRoutes.js       # /api/users/*
│   └── viewRoutes.js       # EJS page routes
├── utils/
│   └── generateToken.js    # JWT generation + cookie setter
├── views/
│   ├── partials/
│   │   ├── navbar.ejs
│   │   └── footer.ejs
│   └── pages/
│       ├── home.ejs
│       ├── login.ejs
│       ├── register.ejs
│       ├── dashboard.ejs
│       ├── createPost.ejs
│       ├── post.ejs
│       ├── editPost.ejs
│       ├── profile.ejs
│       ├── editProfile.ejs
│       ├── 404.ejs
│       └── error.ejs
└── public/
    └── css/
        └── style.css
```

---

## 🚀 Setup & Run

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd devblog
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/devblog
JWT_SECRET=your_super_secret_key_here
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running locally, or use a cloud URI (MongoDB Atlas).

### 4. Run the App

```bash
# Development (with auto-restart)
npm run dev

# Production
npm start
```

Visit: `http://localhost:3000`

---

## 🔌 API Endpoints

### Auth
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login + get token |
| POST | `/api/auth/logout` | Private | Logout (clear cookie) |

### Posts
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/api/posts` | Public | All posts (search, pagination) |
| POST | `/api/posts` | Private | Create post |
| GET | `/api/posts/:id` | Public | Get single post |
| PUT | `/api/posts/:id` | Private (owner) | Update post |
| DELETE | `/api/posts/:id` | Private (owner) | Delete post |
| PUT | `/api/posts/:id/like` | Private | Like/Unlike post |
| POST | `/api/posts/:id/comments` | Private | Add comment |

### Users
| Method | Route | Access | Description |
|--------|-------|--------|-------------|
| GET | `/api/users/me` | Private | Get own profile |
| GET | `/api/users/:id` | Public | Get user profile + posts |
| PUT | `/api/users/:id` | Private (owner) | Update profile |

### Pages (EJS)
| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/login` | Login page |
| `/register` | Register page |
| `/dashboard` | All posts (search, paginate) |
| `/posts/new` | Create post form |
| `/posts/:id` | Single post |
| `/posts/:id/edit` | Edit post form |
| `/profile/:id` | User profile |
| `/profile/edit/me` | Edit own profile |

---

## 🧠 Key Learning Concepts

### Authentication vs Authorization
- **Authentication** = who are you? (JWT login)
- **Authorization** = what can you do? (owner check on edit/delete)

### Why Cookies for JWT?
- SSR pages can't use `localStorage` easily
- `httpOnly` cookies are protected from XSS
- Automatically sent with every request

### Why References in MongoDB?
- Users and posts grow independently
- Avoids duplicating user data in every post
- Use `.populate()` to join at query time

### Why Middleware?
- Write auth logic once, apply to any route
- `protect` for API routes (returns JSON)
- `protectView` for EJS pages (redirects to login)

---

## 🧪 Testing with Postman

1. Register: `POST /api/auth/register` with `{ name, email, password }`
2. Login: `POST /api/auth/login` — saves token in cookie
3. Create post: `POST /api/posts` with `Authorization: Bearer <token>` or cookie

---

## 📦 Dependencies

| Package | Purpose |
|---------|---------|
| express | Web framework |
| mongoose | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT creation/verification |
| cookie-parser | Parse httpOnly cookies |
| dotenv | Environment variables |
| ejs | Server-side templating |
| method-override | DELETE/PUT from HTML forms |
| nodemon | Dev auto-restart |
