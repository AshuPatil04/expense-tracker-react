

export interface Transaction {
  id?: string;
  amount: number;
  date: string;
  description: string;
  category: 'Income' | 'Expense';
}

export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}
