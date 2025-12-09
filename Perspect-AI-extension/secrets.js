// secrets.js - Updated for your API
const SECRET_KEYS = {
    // Your main API configuration
    MAIN_API_KEY: '97990b5b-db70-4d2a-9057-941d60519348',
    MAIN_API_ENDPOINT: 'https://admin-api.exa.ai/team-management/api-keys', // Replace with your actual endpoint
    
    // Optional: External APIs for fallback (keep these empty if you only want to use your API)
    GOOGLE_API_KEY: '',
    GOOGLE_SEARCH_ENGINE_ID: '',
    BING_API_KEY: '',
    SERPAPI_KEY: ''
};

// Update CONFIG to use your API
CONFIG.API.ENDPOINTS.ANALYSIS = SECRET_KEYS.MAIN_API_ENDPOINT + '/analyze';
CONFIG.API.ENDPOINTS.SEARCH_VERIFY = SECRET_KEYS.MAIN_API_ENDPOINT + '/search-verify';
CONFIG.API.HEADERS['X-API-Key'] = SECRET_KEYS.MAIN_API_KEY; 