const axios = require('axios');

class AIService {
  constructor(baseURL) {
    this.baseURL = baseURL || 'http://localhost:8080';
    this.client = axios.create({ baseURL: this.baseURL });
  }

  /**
   * Process natural language command for TV control
   */
  async processCommand(text) {
    try {
      const response = await this.client.post('/complete', { prompt: text });
      return response.data.result || response.data;
    } catch (error) {
      console.error('AI Service error:', error.message);
      // Fallback to local command processing if AI service fails
      return this.localProcessCommand(text);
    }
  }

  /**
   * Local TV command processing (fallback)
   */
  localProcessCommand(text) {
    const lowerText = text.toLowerCase();
    
    const commands = {
      'turn on': { action: 'power_on', response: 'Turning on the TV' },
      'turn off': { action: 'power_off', response: 'Turning off the TV' },
      'power on': { action: 'power_on', response: 'Powering on the TV' },
      'power off': { action: 'power_off', response: 'Powering off the TV' },
      'volume up': { action: 'volume_up', response: 'Increasing volume' },
      'volume down': { action: 'volume_down', response: 'Decreasing volume' },
      'increase volume': { action: 'volume_up', response: 'Volume increased' },
      'decrease volume': { action: 'volume_down', response: 'Volume decreased' },
      'next channel': { action: 'next_channel', response: 'Switching to next channel' },
      'previous channel': { action: 'prev_channel', response: 'Switching to previous channel' },
      'mute': { action: 'mute', response: 'TV muted' },
      'unmute': { action: 'unmute', response: 'TV unmuted' },
      'show menu': { action: 'menu', response: 'Showing menu' },
      'input hdmi': { action: 'hdmi', response: 'Switching to HDMI input' },
    };

    // Find matching command
    for (const [key, cmd] of Object.entries(commands)) {
      if (lowerText.includes(key)) {
        return cmd.response;
      }
    }

    return `Processing command: ${text}`;
  }

  /**
   * Get TV recommendations based on history
   */
  async getRecommendations(userId, history) {
    try {
      const response = await this.client.post('/recommend', { userId, history });
      return response.data;
    } catch (error) {
      console.error('Recommendation error:', error.message);
      return { recommendations: [] };
    }
  }

  /**
   * Get health status
   */
  async getHealth() {
    try {
      const response = await this.client.get('/health');
      return response.data;
    } catch (error) {
      return { status: 'unavailable', error: error.message };
    }
  }
}

module.exports = AIService;