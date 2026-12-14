const express = require('express');
const searchController = require('../controllers/searchController');

const router = express.Router();

router.get('/global', searchController.globalSearch);

module.exports = router;
