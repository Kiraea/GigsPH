export function ConvertDateTimeToReadable(dateInput: string): string {
    //  ISO 8601 Timestamp
    //2026-11-22T03:00:00Z

    const newDate = new Date(dateInput)

    if (Number.isNaN(newDate.getTime())) {
        return 'Date Unavailable'
    }

    return newDate
        .toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric',
            timeZone: 'UTC',
        })
        .toString()
}

export function ConvertDateTimeToReadableSummary(dateInput: string): string {
    //  ISO 8601 Timestamp
    //2026-11-22T03:00:00Z

    const newDate = new Date(dateInput)

    if (Number.isNaN(newDate.getTime())) {
        return 'Date Unavailable'
    }

    const currentDate = new Date()

    const timeDifference = Math.abs(currentDate.getTime() - newDate.getTime())

    const oneDayMilliseconds = 1000 * 60 * 60 * 24

    // Less than 1 day away -> show time (e.g. 3:00 PM)
    if (timeDifference < oneDayMilliseconds) {
        return newDate.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: 'numeric',
        })
    } else {
        return newDate.toLocaleDateString('en-US', {
            day: 'numeric',
            month: 'short',
        })
    }
}

export function formatDateTime(dateInput: string): string {
    const date = new Date(dateInput)

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable'
    }

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    })
}

export function formatShortDate(dateInput: string): string {
    const date = new Date(dateInput)

    if (Number.isNaN(date.getTime())) {
        return 'TBD'
    }

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    })
}
