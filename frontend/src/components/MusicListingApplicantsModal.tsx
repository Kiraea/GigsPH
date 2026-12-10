import { useQuery } from '@tanstack/react-query'
import { Modal } from '#/components/Modal.tsx'
import {
    getMusicListingApplicationsQuery,
    type MusicListingApplicationStatus,
    useAcceptMusicListingApplication,
} from '#/queries/musicListingQueries.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type MusicListingApplicantsModalProps = {
    musicListingId: string
    listingTitle: string
    slotId: string
    canAccept: boolean
    onClose: () => void
}

const statusOrder: Record<MusicListingApplicationStatus, number> = {
    Accepted: 0,
    Pending: 1,
    Withdrawn: 2,
}

const statusBadgeClasses: Record<MusicListingApplicationStatus, string> = {
    Accepted:
        'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    Pending:
        'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300',
    Withdrawn:
        'border-background-low bg-background-medium text-foreground-low',
}

function getInitials(displayName: string) {
    const parts = displayName.trim().split(/\s+/)
    if (parts.length === 0 || !parts[0]) return '?'
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

export function MusicListingApplicantsModal(
    props: MusicListingApplicantsModalProps,
) {
    const applicationsQuery = useQuery(
        getMusicListingApplicationsQuery(props.musicListingId),
    )
    const acceptMutation = useAcceptMusicListingApplication()

    const slot = (applicationsQuery.data?.slots ?? []).find(
        (item) => item.slotId === props.slotId,
    )

    const applicants = [...(slot?.applicants ?? [])].sort(
        (a, b) => statusOrder[a.status] - statusOrder[b.status],
    )

    const isSlotFilled = applicants.some(
        (applicant) => applicant.status === 'Accepted',
    )
    const pendingCount = applicants.filter(
        (applicant) => applicant.status === 'Pending',
    ).length

    return (
        <Modal
            onClose={props.onClose}
            closeDisabled={acceptMutation.isPending}
            className="max-w-lg bg-background-high"
        >
            <div className="flex items-start justify-between gap-4 border-b border-background-low pb-4">
                <div className="min-w-0 flex flex-col gap-1">
                    <p className="truncate text-xs font-medium text-foreground-low">
                        {props.listingTitle}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-foreground-high">
                            {slot ? `${slot.instrument.name} Applicants` : 'Applicants'}
                        </h2>
                        {slot && (
                            <span
                                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                                    isSlotFilled
                                        ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                        : 'border-background-low bg-background-medium text-foreground-medium'
                                }`}
                            >
                                {isSlotFilled ? 'Filled' : 'Open'}
                            </span>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={props.onClose}
                    disabled={acceptMutation.isPending}
                    aria-label="Close modal"
                    className="shrink-0 rounded-lg border border-background-low px-2.5 py-1 text-sm font-medium text-foreground-medium hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                    ✕
                </button>
            </div>

            {!props.canAccept && (
                <div className="rounded-lg border border-background-low bg-background-medium px-3 py-2 text-xs text-foreground-low">
                    This listing is no longer accepting applicants. Showing
                    application history only.
                </div>
            )}

            {applicationsQuery.isPending && (
                <div className="rounded-xl border border-background-low bg-background-medium/50 py-8 text-center text-sm text-foreground-low">
                    Loading applicants...
                </div>
            )}

            {applicationsQuery.isError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                    {getApiErrorMessage(applicationsQuery.error)}
                </div>
            )}

            {!applicationsQuery.isPending &&
                !applicationsQuery.isError &&
                slot && (
                    <div className="flex flex-col gap-2.5">
                        {applicants.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-background-low bg-background-medium/40 py-8 text-center">
                                <p className="text-sm font-medium text-foreground-medium">
                                    No applicants yet
                                </p>
                                <p className="mt-1 text-xs text-foreground-low">
                                    Musicians who apply for{' '}
                                    {slot.instrument.name} will show up here.
                                </p>
                            </div>
                        ) : (
                            applicants.map((applicant) => {
                                const isAcceptingThis =
                                    acceptMutation.isPending &&
                                    acceptMutation.variables?.applicationId ===
                                        applicant.applicationId

                                return (
                                    <div
                                        key={applicant.applicationId}
                                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                                            applicant.status === 'Accepted'
                                                ? 'border-emerald-500/40 bg-emerald-500/5'
                                                : 'border-background-low bg-background-medium/40'
                                        }`}
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-background-low text-xs font-semibold text-foreground-high">
                                                {getInitials(
                                                    applicant.displayName,
                                                )}
                                            </div>
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="truncate font-semibold text-foreground-high">
                                                        {applicant.displayName}
                                                    </span>
                                                    <span
                                                        className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusBadgeClasses[applicant.status]}`}
                                                    >
                                                        {applicant.status}
                                                    </span>
                                                </div>
                                                {applicant.note && (
                                                    <p className="break-words text-sm text-foreground-medium">
                                                        {applicant.note}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {props.canAccept &&
                                            applicant.status === 'Pending' &&
                                            !isSlotFilled && (
                                                <button
                                                    type="button"
                                                    disabled={
                                                        acceptMutation.isPending
                                                    }
                                                    onClick={() =>
                                                        acceptMutation.mutate({
                                                            musicListingId:
                                                                props.musicListingId,
                                                            applicationId:
                                                                applicant.applicationId,
                                                        })
                                                    }
                                                    className="shrink-0 rounded-lg bg-foreground-high px-3.5 py-1.5 text-sm font-medium text-background-high hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {isAcceptingThis
                                                        ? 'Accepting...'
                                                        : 'Accept'}
                                                </button>
                                            )}
                                    </div>
                                )
                            })
                        )}
                    </div>
                )}

            {acceptMutation.isError && (
                <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                    {getApiErrorMessage(acceptMutation.error)}
                </div>
            )}

            <div className="flex items-center justify-between border-t border-background-low pt-3">
                <span className="text-xs text-foreground-low">
                    {applicants.length}{' '}
                    {applicants.length === 1 ? 'applicant' : 'applicants'}
                    {pendingCount > 0 ? ` • ${pendingCount} pending` : ''}
                </span>
                <button
                    type="button"
                    onClick={props.onClose}
                    disabled={acceptMutation.isPending}
                    className="rounded-lg border border-foreground-low bg-background-high px-4 py-1.5 text-sm font-medium text-foreground-high hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Done
                </button>
            </div>
        </Modal>
    )
}
