import axios from 'axios';

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || '';

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000, // 10초 타임아웃 예시
});

// 인터셉터 설정 등 공통 기능 추가 가능

export default axiosInstance;
