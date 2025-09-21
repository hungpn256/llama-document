import axios, { AxiosInstance, AxiosResponse } from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class BaseApiService {
  protected api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor
    this.api.interceptors.request.use(
      config => {
        console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      error => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        console.log(`✅ ${response.status} ${response.config.url}`);
        return response;
      },
      error => {
        console.error('Response error:', error);

        if (error.response) {
          // Server responded with error status
          const message =
            error.response.data?.message ||
            `HTTP error! status: ${error.response.status}`;
          return Promise.reject(new Error(message));
        } else if (error.request) {
          // Request was made but no response received
          return Promise.reject(
            new Error('Network error - no response received')
          );
        } else {
          // Something else happened
          return Promise.reject(
            new Error(error.message || 'Unknown error occurred')
          );
        }
      }
    );
  }

  protected async get<T>(
    url: string,
    params?: Record<string, unknown>
  ): Promise<T> {
    const response = await this.api.get<T>(url, { params });
    return response.data;
  }

  protected async post<T>(
    url: string,
    data?: Record<string, unknown>
  ): Promise<T> {
    const response = await this.api.post<T>(url, data);
    return response.data;
  }

  protected async put<T>(
    url: string,
    data?: Record<string, unknown>
  ): Promise<T> {
    const response = await this.api.put<T>(url, data);
    return response.data;
  }

  protected async delete<T>(url: string): Promise<T> {
    const response = await this.api.delete<T>(url);
    return response.data;
  }

  protected async postFormData<T>(url: string, formData: FormData): Promise<T> {
    const response = await this.api.post<T>(url, formData, {
      headers: {
        // Để undefined để axios tự set đúng Content-Type cho FormData
        'Content-Type': undefined,
      },
    });
    return response.data;
  }
}

export default BaseApiService;
