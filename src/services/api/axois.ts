// src/services/api/axios.ts
import axios from 'axios';

export const api = axios.create({
  baseURL: 'https://fairbroapi.lgdlong.site',
  headers: {
    'Content-Type': 'application/json',
  },
});
