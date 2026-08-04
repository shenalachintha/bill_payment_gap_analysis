import apiClient from './apiClient';

export const authService = {
  /**
   * Sends login credentials to backend API
   * @param {string} username 
   * @param {string} password 
   * @returns {Promise<Object>} Response containing token, username, role, expiresAt
   */
  async login(username, password) {
    const response = await apiClient.post('/auth/login', { username, password });
    return response.data; // ApiResponse<LoginResponseDto>
  }
};

export default authService;
