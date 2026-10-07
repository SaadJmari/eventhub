export const getError = err => {
    const d = err.response?.data;
    if(d?.errors) { return Object.entries(d.errors).map(([k, v]) => `${k}: ${v.join(', ')}`).join(' | ')}
    return d?.message || 'Erreur serveur';
}