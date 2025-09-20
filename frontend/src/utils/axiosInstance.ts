import { useAuthStore } from '@/store/auth';
import axios from 'axios';

const BASE_URL = 'https://www.kduck.store/api';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// 인터셉터 설정 등 공통 기능 추가 가능

export default axiosInstance;

// 응답 인터셉터: 401/419 등 인증 만료 시 전역 상태 정리
axiosInstance.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url ?? '';

    const isAuthEndpoint = url.includes('/auth/'); // 예: /auth/me, /auth/logout 등

    if ((status === 401 || status === 419) && isAuthEndpoint) {
      try {
        useAuthStore.getState().reset();
      } catch (e) {
        console.warn('auth reset 실패', e);
      }
    }


    return Promise.reject(error);
  }
);
