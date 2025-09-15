import axios from 'axios';
import { useAuthStore } from '@/store/auth';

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
    if (status === 401 || status === 419) {
      try {
        // zustand 스토어에 직접 접근해 상태 초기화
        useAuthStore.getState().clear();
      } catch {}
    }
    return Promise.reject(error);
  }
);
