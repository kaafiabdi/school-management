import api from '../services/api';

export const getImageUrl = (p?: string | null) => {
    if (!p) return '';
    try {
        if (p.startsWith('http')) return p;
    } catch (e) {
        return '';
    }
    const base = api.defaults.baseURL?.replace('/api', '') || '';
    return `${base}${p}`;
};

export default getImageUrl;
