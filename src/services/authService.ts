
import axios from 'axios';
import { User, AuthResponse } from '../types';

const API_URL = 'http://localhost:8080';

class AuthService {
  async login(username: string, password: string): Promise<AuthResponse> {
    try {

      const response = await axios.get(`${API_URL}/users?username=${username}&password=${password}`);
      const users = response.data;
      
      if (users.length === 0) {
        throw new Error('Invalid username or password');
      }

      const user = users[0];
      const token = `mock-jwt-${user.id}-${Date.now()}`;

  
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      return { user, token };
    } catch (error) {
      throw new Error('Invalid username or password');
    }
  }

  async register(data: { username: string; email?: string }): Promise<AuthResponse> {
    try {
    
      const existing = await axios.get(`${API_URL}/users?username=${data.username}`);
      if (existing.data.length > 0) {
        throw new Error('Username already exists');
      }

   
      const newUser: User = {
        id: Date.now().toString(),
        username: data.username,
        email: data.email || `${data.username}@finance.com`,
      };

     
      const response = await axios.post(`${API_URL}/users`, newUser);
      const user = response.data;
      const token = `mock-jwt-${user.id}-${Date.now()}`;

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      return { user, token };
    } catch (error: any) {
      if (error.response?.status === 409 || error.message.includes('exists')) {
        throw new Error('Username already exists');
      }
      throw new Error('Registration failed');
    }
  }

  getCurrentUser(): User | null {
    const str = localStorage.getItem('user');
    return str ? JSON.parse(str) : null;
  }

  logout(): void {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  }
}

export const authService = new AuthService();
