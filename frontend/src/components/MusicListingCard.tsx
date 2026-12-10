import { Clock, MapPin } from 'lucide-react'
import {
    type MusicListingApplicationStatus,
    type MusicListingDto,
} from '#/queries/musicListingQueries.ts'
import { formatDateTime, formatShortDate } from '#/utils/formatDateTime.ts'

type MusicListingCardProps = {
    listing: MusicListingDto
    onApply: (musicListingId: string, slotId: string) => void
    myApplicationSlotById: Record<string, MusicListingApplicationStatus>
}

export function MusicListingCard(props: MusicListingCardProps) {
    const listing = props.listing
    const openSlotCount = listing.slots.filter((slot) => !slot.isFilled).length

    const isClosed =
        new Date(listing.expiresAt) <= new Date() ||
        new Date(listing.startsAt) <= new Date()

    return (
        <div className="flex flex-col gap-5 rounded-2xl border border-background-low bg-background-high p-5 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-foreground-high">
                        {listing.title}
                    </h2>
                    {listing.genre && (
                        <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                            {listing.genre.name}
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1 text-sm text-foreground-medium">
                    <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 shrink-0 text-foreground-low" />
                        <span>
                            {listing.city} • {formatDateTime(listing.startsAt)}{' '}
                            – {formatDateTime(listing.endsAt)}
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-foreground-low">
                        <Clock className="h-3.5 w-3.5 shrink-0" />
                        <span>
                            {isClosed
                                ? 'Applications closed'
                                : `Closes ${formatShortDate(listing.expiresAt)}`}
                        </span>
                    </span>
                </div>

                {listing.description && (
                    <p className="mt-1 text-sm text-foreground-medium">
                        {listing.description}
                    </p>
                )}
            </div>

            <div className="flex shrink-0 flex-col gap-2 border-t border-background-low pt-4 lg:w-80 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-5">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-foreground-high">
                        Slots
                    </span>
                    <span className="text-xs text-foreground-low">
                        {openSlotCount} of {listing.slots.length} open
                    </span>
                </div>

                <div className="flex flex-col divide-y divide-background-low">
                    {listing.slots.map((slot) => {
                        const myStatus = props.myApplicationSlotById[slot.id]

                        let buttonText = 'Apply'
                        let isDisabled = false
                        let buttonClass =
                            'rounded-lg bg-purple-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-purple-700'

                        if (myStatus === 'Accepted') {
                            buttonText = 'Accepted'
                            isDisabled = true
                            buttonClass =
                                'rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300'
                        } else if (slot.isFilled) {
                            buttonText = 'Filled'
                            isDisabled = true
                            buttonClass =
                                'rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300'
                        } else if (myStatus === 'Pending') {
                            buttonText = 'Applied'
                            isDisabled = true
                            buttonClass =
                                'rounded-full bg-amber-500/15 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300'
                        } else if (isClosed) {
                            buttonText = 'Closed'
                            isDisabled = true
                            buttonClass =
                                'rounded-full bg-background-low px-3 py-1 text-xs font-medium text-foreground-low'
                        }

                        const isFilledRow =
                            slot.isFilled && myStatus !== 'Accepted'

                        return (
                            <div
                                key={slot.id}
                                className={`flex items-center justify-between gap-3 py-2.5 ${
                                    isFilledRow
                                        ? 'rounded-lg bg-background-medium px-2.5 text-foreground-low'
                                        : ''
                                }`}
                            >
                                <div className="flex min-w-0 flex-col">
                                    <span
                                        className={`truncate text-sm font-medium ${
                                            isFilledRow
                                                ? 'text-foreground-low'
                                                : 'text-foreground-high'
                                        }`}
                                    >
                                        {slot.instrument.name}
                                    </span>
                                    {slot.note && (
                                        <span className="truncate text-xs text-foreground-low">
                                            {slot.note}
                                        </span>
                                    )}
                                </div>

                                <button
                                    type="button"
                                    className={`shrink-0 disabled:cursor-default ${buttonClass}`}
                                    disabled={isDisabled}
                                    onClick={() =>
                                        props.onApply(listing.id, slot.id)
                                    }
                                >
                                    {buttonText}
                                </button>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
