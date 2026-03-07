import api from './api';

/**
 * baseURL is already http://localhost:3000/api (from VITE_API_URL in .env).
 * All paths below are relative to that base — no /api prefix needed.
 */

// POST /api/claims  — submit a new grievance (multipart/form-data for file uploads)
export const submitClaim = async (formData) => {
    const { data } = await api.post('/claims', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data; // { success: true, data: { claimId, ... } }
};

// GET /api/claims/track/email?email=...  — citizen tracks by email
export const trackByEmail = async (email) => {
    const { data } = await api.get('/claims/track/email', { params: { email } });
    return data;
};

// GET /api/claims/:claimId  — fetch a single claim
export const getById = async (claimId) => {
    const { data } = await api.get(`/claims/${claimId}`);
    return data;
};