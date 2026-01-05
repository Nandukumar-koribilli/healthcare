import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5002/api',
});

API.interceptors.request.use((config) => {
    const user = localStorage.getItem('medsmart_user');
    if (user) {
        const { token } = JSON.parse(user);
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

export const api = {
    // Auth
    login: (data: any) => API.post('/auth/login', data),
    register: (data: any) => API.post('/auth/register', data),

    // User
    getUserProfile: (id: string) => API.get(`/users/profile/${id}`),
    updateProfile: (id: string, data: any) => API.put(`/users/profile/${id}`, data),

    // Medicines
    getMedicineStore: () => API.get('/medicines/store'),
    getUserMedicines: () => API.get('/medicines/my-medicines'),
    addMedicineToUser: (data: any) => API.post('/medicines/add-to-user', data),
    uploadMedicine: (data: FormData) => API.post('/medicines', data),
    deleteMedicine: (id: string) => API.delete(`/medicines/${id}`),

    // Adherence
    logAdherence: (data: any) => API.post('/adherence/log', data),
    getUserLogs: () => API.get('/adherence/user-logs'),

    // Messages
    sendMessage: (data: any) => API.post('/messages/send', data),
    getReceivedMessages: () => API.get('/messages/received'),

    // Admin
    getAllUsers: () => API.get('/users'),
    adminGetAllMedicines: () => API.get('/admin/medicines'),
};

export default API;
