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
