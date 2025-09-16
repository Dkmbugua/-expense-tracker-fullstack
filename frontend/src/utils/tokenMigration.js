// Temporary token migration utility
// This helps old components work with the new auth system

export const getToken = () => {
  // First try the new token key
  let token = localStorage.getItem("access_token");
  
  // If not found, try the old token key
  if (!token) {
    token = localStorage.getItem("token");
    
    // If found in old location, migrate it
    if (token) {
      localStorage.setItem("access_token", token);
      localStorage.removeItem("token"); // Clean up old token
    }
  }
  
  return token;
};

export const getUserId = () => {
  // Try to get user from new format
  try {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      const user = JSON.parse(userStr);
      return user.id;
    }
  } catch (e) {
    // Fall back to old format
  }
  
  // Try old format
  return localStorage.getItem("user_id");
};