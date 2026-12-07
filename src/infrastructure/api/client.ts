import axios from 'axios';

const apiKey = process.env.EXPO_PUBLIC_OCM_API_KEY;

export const api = axios.create({
  baseURL: 'https://api.openchargemap.io/v3',
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'User-Agent': 'Voltra/1.0',
    ...(apiKey ? { 'X-API-Key': apiKey } : {}),
  },
});
