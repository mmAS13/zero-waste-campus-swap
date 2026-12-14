const express = require('express');
const {
  getMeta,
  getItems,
  getMyItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
} = require('../controllers/itemController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Static paths must be declared before "/:id"
router.get('/meta', getMeta);
router.get('/mine', protect, getMyItems);

router
  .route('/')
  .get(getItems)
  .post(protect, upload.single('image'), createItem);

router
  .route('/:id')
  .get(optionalAuth, getItem)
  .put(protect, upload.single('image'), updateItem)
  .delete(protect, deleteItem);

module.exports = router;
