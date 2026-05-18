/**
 * AI Recommendation API Service
 * Connects our frontend with the AI analysis engine.
 */

import API from './api';

// Request AI Recommendations for a specific employee
export const getAIRecommendations = async (employeeId) => {
  const response = await API.post('/ai/recommend', { employeeId });
  return response.data;
};
