const express = require('express');
const router = express.Router();
const { getUserProfile, updateUserProfile, getMe } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/me', protect, getMe);
router.route('/:id')
  .get(getUserProfile)
  .put(protect, updateUserProfile);

module.exports = router;
