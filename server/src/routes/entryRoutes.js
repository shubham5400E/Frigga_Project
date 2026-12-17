const express = require('express');
const requireAuth = require('../middleware/auth');
const {
  listEntries,
  getEntry,
  createEntry,
  updateEntry,
  deleteEntry,
} = require('../controllers/entryController');

const router = express.Router();

router.use(requireAuth);

router.get('/', listEntries);
router.post('/', createEntry);
router.get('/:id', getEntry);
router.patch('/:id', updateEntry);
router.delete('/:id', deleteEntry);

module.exports = router;
