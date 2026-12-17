import axiosClient from './axiosClient';

export const login = (data) => axiosClient.post('/auth/login', data);
export const register = (data) => axiosClient.post('/auth/register', data);
export const getMe = () => axiosClient.get('/auth/me');
export const updateMe = (data) => axiosClient.put('/auth/me', data);
export const changePassword = (data) => axiosClient.put('/auth/password', data);
