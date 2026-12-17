import axiosClient from './axiosClient';

export const getTasks = (from, to) => axiosClient.get('/tasks', { params: { from, to } });
export const createTask = (data) => axiosClient.post('/tasks', data);
export const updateTask = (id, data) => axiosClient.put(`/tasks/${id}`, data);
export const deleteTask = (id) => axiosClient.delete(`/tasks/${id}`);
