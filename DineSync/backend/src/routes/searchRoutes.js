const express = require('express');
const searchController = require('../controllers/searchController');

const router = express.Router();

// Public: GET /api/search?q=text -> { restaurants: [...], dishes: [...] }
router.get('/', searchController.getSearchSuggestions);

// Public: GET /api/search/cities -> cities that have restaurants (for the city dropdown)
router.get('/cities', searchController.getCities);

// Public: GET /api/search/cuisines -> cuisines that restaurants serve (for the cuisine filter)
router.get('/cuisines', searchController.getCuisines);

module.exports = router;
