import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // To be adjusted to the FastAPI backend URL
  timeout: 5000,
});

export const fetchComfortData = async (settings) => {
  const heightInMeters = parseFloat(settings.height) / 100;
  const weightInKg = parseFloat(settings.weight);
  
  const genderMap = { 'male': 1, 'female': 2 };
  const postureMap = { 'supine': 1, 'lateral': 2, 'prone': 2 };
  const quiltMap = { 'thin': 1, 'medium': 2, 'thick': 3 };

  const params = {
    height: heightInMeters || 1.70,
    weight: weightInKg || 60,
    gender: genderMap[settings.gender] || 1,
    posture: postureMap[settings.posture] || 1,
    quilt: quiltMap[settings.quilt] || 2
  };

  const response = await api.get('/comfort', { params });
  return response.data;
};

export const updateUserSettings = async (settings) => {
  // Not used in this stateless implementation since we pass params via GET
  // But kept for future structure
  const response = await api.post('/settings', settings);
  return response.data;
};

export default api;
