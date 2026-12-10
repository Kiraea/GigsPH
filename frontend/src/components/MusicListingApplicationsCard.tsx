import {
    type MusicListingApplicationStatus,
    type MyMusicListingApplicationDto,
    useCancelMusicListingApplication,
} from '#/queries/musicListingQueries.ts'
import { formatShortDate } from '#/utils/formatDateTime.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type MusicListingApplicationCardProps = {
    application: MyMusicListingApplicationDto
}

const statusBadgeClasses: Record<MusicListingApplicationStatus, string> = {
    Pending: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
    Accepted: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    Withdrawn: 'bg-background-low text-foreground-low',
}

export function MusicListingApplicationCard(
    props: MusicListingApplicationCardProps,
) {
    const application = props.application
    const cancelMutation = useCancelMusicListingApplication()

    const handleCancel = () => {
        cancelMutation.mutate({
            applicationId: application.applicationId,
            musicListingId: application.musicListingId,
        })
    }

    const hasStarted = new Date(application.startsAt) <= new Date()
    const isListingCancelled = application.listingCancelledAt !== null

    const actionLabel =
        application.status === 'Pending'
            ? 'Withdraw'
            : application.status === 'Accepted'
              ? 'Cancel Booking'
              : ''

    return (
        <div className="flex flex-col gap-2.5 rounded-xl border border-background-low bg-background-high p-3.5">
            <div className="flex flex-col gap-0.5">
                <p className="truncate text-sm font-semibold text-foreground-high">
                    {application.listingTitle}
                </p>
                <p className="text-xs text-foreground-low">
                    {application.instrument.name} • {application.city} •{' '}
                    {formatShortDate(application.startsAt)}
                </p>
            </div>

            {application.note && (
                <p className="line-clamp-2 text-xs text-foreground-medium">
                    {application.note}
                </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadgeClasses[application.status]}`}
                    >
                        {application.status}
                    </span>
                    {isListingCancelled && (
                        <span className="rounded-full bg-red-500/15 px-2.5 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
                            Listing Cancelled
                        </span>
                    )}
                </div>

                {actionLabel && !isListingCancelled && (
                    <button
                        type="button"
                        onClick={handleCancel}
                        disabled={cancelMutation.isPending || hasStarted}
                        className={
                            application.status === 'Accepted'
                                ? 'rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50 dark:text-red-400'
                                : 'rounded-lg border border-background-low bg-background-high px-2.5 py-1 text-xs font-medium text-foreground-medium hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-50'
                        }
                    >
                        {cancelMutation.isPending ? 'Updating...' : actionLabel}
                    </button>
                )}
            </div>

            {cancelMutation.isError && (
                <p className="text-xs text-red-500">
                    {getApiErrorMessage(cancelMutation.error)}
                </p>
            )}
        </div>
    )
}
