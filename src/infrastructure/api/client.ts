import axios from "axios"

const apiKey = process.env.EXPO_PUBLIC_OCM_API_KEY

export const api = axios.create({
  baseURL: "https://api.openchargemap.io/v3",
  timeout: 15000,
  params: apiKey ? { key: apiKey } : undefined,
  headers: {
    Accept: "application/json",
    "X-API-Key": apiKey ?? "",
  },
})
