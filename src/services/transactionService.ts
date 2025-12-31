import axios, { AxiosResponse } from 'axios';
import { Transaction } from '../types';

const API_URL = 'http://localhost:8080/transactions';

class TransactionService {
  async getAll(): Promise<Transaction[]> {
    const res: AxiosResponse<Transaction[]> = await axios.get(API_URL);
    return res.data;
  }

  async create(tx: Omit<Transaction, 'id'>): Promise<Transaction> {
    const res: AxiosResponse<Transaction> = await axios.post(API_URL, tx);
    return res.data;
  }

  async update(id: string, tx: Omit<Transaction, 'id'>): Promise<Transaction> {
    const res: AxiosResponse<Transaction> = await axios.patch(`${API_URL}/${id}`, tx);
    return res.data;
  }

  async delete(id: string): Promise<void> {
    await axios.delete(`${API_URL}/${id}`);
  }
}

export const transactionService = new TransactionService();
