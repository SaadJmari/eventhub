const colors = {
    draft: 'bg-gray-200 text-gray-800',
    published: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-yellow-800',
    confirmed: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800'
}

export default function StatusBadge({ status}) {
    return <span className={`px-2 py-1 rounded text-xs font-medium ${colors[status]}`}>{status}</span>
};