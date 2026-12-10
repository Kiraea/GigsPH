import { Link } from '@tanstack/react-router'
import type {
    GetMyBandInvitationResponse,
    InvitationResponseRequest,
} from '#/queries/bandQueries.tsx'
import { useInvitationResponse } from '#/queries/bandQueries.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

export function BandInvitationsCard({
    bandInvitation,
}: {
    bandInvitation: GetMyBandInvitationResponse
}) {
    const invitationResponse = useInvitationResponse()

    const handleInvitationResponse = (
        status: InvitationResponseRequest['status'],
    ) => {
        invitationResponse.mutate({
            invitationId: bandInvitation.invitationId,
            request: { status: status },
        })
    }

    return (
        <div className="flex flex-col bg-background-medium border border-background-low gap-3 text-foreground-low p-4 rounded-2xl">
            <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 shrink-0 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 text-xs font-semibold flex justify-center items-center">
                    {bandInvitation.bandName.substring(0, 1).toUpperCase()}
                </div>
                <div className="flex flex-col min-w-0">
                    <Link
                        to="/bands/$bandId"
                        params={{ bandId: bandInvitation.bandId }}
                        className="text-sm font-semibold text-foreground-high truncate hover:underline"
                    >
                        {bandInvitation.bandName}
                    </Link>
                    <p className="text-xs text-foreground-low">
                        Invited by{' '}
                        <Link
                            to="/users/$userId"
                            params={{ userId: bandInvitation.invitedByUserId }}
                            className="font-semibold text-foreground-medium hover:underline"
                        >
                            {bandInvitation.invitedByDisplayName}
                        </Link>
                    </p>
                </div>
            </div>

            <hr className="border-t border-background-low" />

            {invitationResponse.isError && (
                <div className="text-xs text-red-500">
                    {getApiErrorMessage(invitationResponse.error)}
                </div>
            )}

            <div className="flex gap-2">
                <button
                    type="button"
                    disabled={invitationResponse.isPending}
                    onClick={() => handleInvitationResponse('Accepted')}
                    className="bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-xl text-xs font-medium text-white disabled:opacity-50 transition-colors"
                >
                    Accept
                </button>
                <button
                    type="button"
                    className="bg-background-low hover:opacity-90 px-3 py-1.5 rounded-xl text-xs font-medium text-foreground-medium disabled:opacity-50 transition-opacity"
                    onClick={() => handleInvitationResponse('Rejected')}
                    disabled={invitationResponse.isPending}
                >
                    Reject
                </button>
            </div>
        </div>
    )
}
