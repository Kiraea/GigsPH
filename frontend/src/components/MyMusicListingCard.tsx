import { Clock, MapPin } from 'lucide-react'
import {
    type MyMusicListingDto,
    useCancelMusicListing,
    useDeleteMusicListing,
} from '#/queries/musicListingQueries.ts'
import { formatDateTime, formatShortDate } from '#/utils/formatDateTime.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type MyMusicListingCardProps = {
    listing: MyMusicListingDto
    onViewApplicants: (
        musicListingId: string,
        listingTitle: string,
        slotId: string,
        canAccept: boolean,
    ) => void
}

export function MyMusicListingCard(props: MyMusicListingCardProps) {
    const listing = props.listing
    const deleteMutation = useDeleteMusicListing()
    const cancelMutation = useCancelMusicListing()

    const openSlotCount = listing.slots.filter((slot) => !slot.isFilled).length
    const isCancelled = listing.cancelledAt !== null
    const hasStarted = new Date(listing.startsAt) <= new Date()
    const canAccept = !isCancelled && !hasStarted
    const isMutating = deleteMutation.isPending || cancelMutation.isPending

    return (
        <div className="flex flex-col gap-5 rounded-2xl border border-background-low bg-background-high p-5 lg:flex-row">
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-foreground-high">
                            {listing.title}
                        </h2>
                        {listing.genre && (
                            <span className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                                {listing.genre.name}
                            </span>
                        )}
                        {isCancelled && (
                            <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
                                Cancelled
                            </span>
                        )}
                        {!isCancelled && hasStarted && (
                            <span className="rounded-full bg-background-medium px-2.5 py-0.5 text-xs font-medium text-foreground-low">
                                Started
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-1 text-sm text-foreground-medium">
                        <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-4 w-4 shrink-0 text-foreground-low" />
                            <span>
                                {listing.city} •{' '}
                                {formatDateTime(listing.startsAt)} –{' '}
                                {formatDateTime(listing.endsAt)}
                            </span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-foreground-low">
                            <Clock className="h-3.5 w-3.5 shrink-0" />
                            <span>
                                Closes {formatShortDate(listing.expiresAt)} •{' '}
                                {listing.pendingApplicationCount} pending
                            </span>
                        </span>
                    </div>

                    {listing.description && (
                        <p className="mt-1 text-sm text-foreground-medium">
                            {listing.description}
                        </p>
                    )}
                </div>

                <div className="flex flex-col gap-2 pt-1">
                    {!isCancelled && !listing.hasApplications && (
                        <div>
                            <button
                                type="button"
                                disabled={isMutating}
                                onClick={() =>
                                    deleteMutation.mutate(listing.id)
                                }
                                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
                            >
                                {deleteMutation.isPending
                                    ? 'Deleting...'
                                    : 'Delete Listing'}
                            </button>
                        </div>
                    )}

                    {!isCancelled && listing.hasApplications && !hasStarted && (
                        <div>
                            <button
                                type="button"
                                disabled={isMutating}
                                onClick={() =>
                                    cancelMutation.mutate(listing.id)
                                }
                                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400"
                            >
                                {cancelMutation.isPending
                                    ? 'Cancelling...'
                                    : 'Cancel Listing'}
                            </button>
                        </div>
                    )}

                    {deleteMutation.isError && (
                        <p className="text-xs text-red-500">
                            {getApiErrorMessage(deleteMutation.error)}
                        </p>
                    )}
                    {cancelMutation.isError && (
                        <p className="text-xs text-red-500">
                            {getApiErrorMessage(cancelMutation.error)}
                        </p>
                    )}
                </div>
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
                    {listing.slots.map((slot) => (
                        <div
                            key={slot.id}
                            className="flex items-center justify-between gap-3 py-2.5"
                        >
                            <div className="flex min-w-0 flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="truncate text-sm font-medium text-foreground-high">
                                        {slot.instrument.name}
                                    </span>
                                    <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                            slot.isFilled
                                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                                : 'bg-background-medium text-foreground-low'
                                        }`}
                                    >
                                        {slot.isFilled ? 'Filled' : 'Open'}
                                    </span>
                                </div>
                                {slot.note && (
                                    <span className="truncate text-xs text-foreground-low">
                                        {slot.note}
                                    </span>
                                )}
                            </div>

                            <button
                                type="button"
                                className="shrink-0 rounded-lg border border-background-low bg-background-high px-3 py-1.5 text-xs font-medium text-foreground-high hover:bg-background-medium"
                                onClick={() =>
                                    props.onViewApplicants(
                                        listing.id,
                                        listing.title,
                                        slot.id,
                                        canAccept,
                                    )
                                }
                            >
                                View Applicants
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
