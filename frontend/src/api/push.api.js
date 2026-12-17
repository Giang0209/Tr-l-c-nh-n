import axiosClient from './axiosClient';

export const getPublicKey = () => axiosClient.get('/push/public-key');
export const subscribePush = (sub) => axiosClient.post('/push/subscribe', sub);
export const unsubscribePush = (endpoint) => axiosClient.post('/push/unsubscribe', { endpoint });
export const testPush = () => axiosClient.post('/push/test');
