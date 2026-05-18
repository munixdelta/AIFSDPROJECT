/**
 * AI API Routes
 * Maps URL endpoints to AI controllers and locks them behind JWT protection.
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { generateAIRecommendation } = require('../controllers/aiController');

// All AI recommendation features must be restricted to logged-in managers
router.use(protect);

// Route for generating AI Evaluation profile analysis: POST /api/ai/recommend
router.post('/recommend', generateAIRecommendation);

module.exports = router;
