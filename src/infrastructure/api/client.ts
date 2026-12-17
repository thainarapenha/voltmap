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

export const isRecoverableApiError = (error: unknown) => {
  if (axios.isCancel(error) || !axios.isAxiosError(error)) return false

  const status = error.response?.status

  if (status == null) return true
  if (status >= 500) return true

  return status === 408 || status === 425 || status === 429
}

export const getApiErrorReason = (error: unknown) => {
  if (!axios.isAxiosError(error)) return "UNKNOWN_ERROR"

  if (error.code) return error.code

  const status = error.response?.status

  return status == null ? "AXIOS_ERROR" : `HTTP_${status}`
}
