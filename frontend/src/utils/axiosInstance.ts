import { useAuthStore } from '@/store/auth';
import axios from 'axios';

const BASE_URL = 'https://www.kduck.store/api';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 
    'Content-Type': 'application/json',
    'X-DEV-USER': 'paktesoo@gmail.com',   // !!git push할 때 지울것!!
   },
  timeout: 30000,
});

export default axiosInstance;

// 응답 인터셉터: 401/419 등 인증 만료 시 전역 상태 정리
axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 419) {
      try {
        // zustand store 직접 접근
        useAuthStore.getState().reset();
      } catch (e) {
        console.warn('auth reset 실패', e);
      }
    }
    return Promise.reject(error);
  }
);
