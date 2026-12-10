export function formatDateTime(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso

    return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })
}

export function formatShortDate(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso

    return date.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
    })
}
