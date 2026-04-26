const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const { protectView, redirectIfLoggedIn } = require('../middlewares/authMiddleware');

// Home → redirect to dashboard or landing
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(6);
    res.render('pages/home', { title: 'DevBlog — Write. Share. Inspire.', posts });
  } catch (err) {
    res.status(500).render('pages/error', { title: 'Error', message: err.message });
  }
});

// Auth pages
router.get('/login', redirectIfLoggedIn, (req, res) => {
  res.render('pages/login', { title: 'Login', error: req.query.error || null });
});

router.get('/register', redirectIfLoggedIn, (req, res) => {
  res.render('pages/register', { title: 'Register', error: req.query.error || null });
});

router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/login');
});

// Dashboard — all posts
router.get('/dashboard', protectView, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 9;
    const search = req.query.search || '';
    const query = search
      ? { $or: [{ title: { $regex: search, $options: 'i' } }, { content: { $regex: search, $options: 'i' } }] }
      : {};

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.render('pages/dashboard', {
      title: 'Dashboard',
      posts,
      user: req.user,
      search,
      pagination: {
        page,
        pages: Math.ceil(total / limit),
        total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    });
  } catch (err) {
    res.status(500).render('pages/error', { title: 'Error', message: err.message });
  }
});

// Create post page
router.get('/posts/new', protectView, (req, res) => {
  res.render('pages/createPost', { title: 'New Post', user: req.user, error: null });
});

// Handle create post form submit
router.post('/posts/new', protectView, async (req, res) => {
  try {
    const { title, content, tags, coverImage } = req.body;
    const post = await Post.create({
      title,
      content,
      tags: tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      coverImage: coverImage || '',
      author: req.user._id
    });
    res.redirect(`/posts/${post._id}`);
  } catch (err) {
    res.render('pages/createPost', { title: 'New Post', user: req.user, error: err.message });
  }
});

// Single post page
router.get('/posts/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name bio email')
      .populate('comments.user', 'name');
    if (!post) return res.status(404).render('pages/404', { title: 'Post Not Found' });

    res.render('pages/post', { title: post.title, post, user: res.locals.currentUser });
  } catch (err) {
    res.status(500).render('pages/error', { title: 'Error', message: err.message });
  }
});

// Edit post page
router.get('/posts/:id/edit', protectView, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('pages/404', { title: 'Post Not Found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.redirect(`/posts/${post._id}`);
    }
    res.render('pages/editPost', {
      title: 'Edit Post',
      post,
      user: req.user,
      error: null
    });
  } catch (err) {
    res.status(500).render('pages/error', { title: 'Error', message: err.message });
  }
});

// Handle edit post form submit
router.post('/posts/:id/edit', protectView, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).render('pages/404', { title: 'Not Found' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.redirect(`/posts/${post._id}`);
    }

    const { title, content, tags, coverImage } = req.body;
    post.title = title;
    post.content = content;
    post.tags = tags ? tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    post.coverImage = coverImage || '';
    post.excerpt = '';
    await post.save();
    res.redirect(`/posts/${post._id}`);
  } catch (err) {
    const post = await Post.findById(req.params.id);
    res.render('pages/editPost', { title: 'Edit Post', post, user: req.user, error: err.message });
  }
});

// Delete post
router.post('/posts/:id/delete', protectView, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post && post.author.toString() === req.user._id.toString()) {
      await post.deleteOne();
    }
    res.redirect('/dashboard');
  } catch (err) {
    res.redirect('/dashboard');
  }
});

// Profile page
router.get('/profile/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).render('pages/404', { title: 'User Not Found' });
    const posts = await Post.find({ author: user._id }).sort({ createdAt: -1 });
    res.render('pages/profile', {
      title: `${user.name}'s Profile`,
      profileUser: user,
      posts,
      user: res.locals.currentUser
    });
  } catch (err) {
    res.status(500).render('pages/error', { title: 'Error', message: err.message });
  }
});

// Edit profile page
router.get('/profile/edit/me', protectView, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.render('pages/editProfile', { title: 'Edit Profile', profileUser: user, user: req.user, error: null, success: null });
});

router.post('/profile/edit/me', protectView, async (req, res) => {
  try {
    const { name, bio, avatar } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    if (req.body.password && req.body.password.length >= 6) {
      user.password = req.body.password;
    }
    await user.save();
    const updated = await User.findById(req.user._id).select('-password');
    res.render('pages/editProfile', { title: 'Edit Profile', profileUser: updated, user: req.user, error: null, success: 'Profile updated!' });
  } catch (err) {
    const user = await User.findById(req.user._id).select('-password');
    res.render('pages/editProfile', { title: 'Edit Profile', profileUser: user, user: req.user, error: err.message, success: null });
  }
});

module.exports = router;
