import { createFileRoute } from '@tanstack/react-router'
import {
    getMyBandInvitationQuery,
    type GetMyBandResponse,
    getMyBandsQuery,
} from '#/queries/bandQueries.tsx'
import { useQuery } from '@tanstack/react-query'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { BandCard } from '#/components/BandCard.tsx'
import { useState } from 'react'
import { CreateBandModal } from '#/components/CreateBandModal.tsx'
import { UserModal } from '#/components/UserModal.tsx'
import { BandInvitationsCard } from '#/components/BandInvitationsCard.tsx'
import { TransferLeadershipModal } from '#/components/TransferLeadershipModal.tsx'
import { LeaveBandModal } from '#/components/LeaveBandModal.tsx'
import { CreatePostmodal } from '#/components/CreatePostmodal.tsx'

export const Route = createFileRoute('/_app/_authenticated/bands')({
    component: RouteComponent,
})

function RouteComponent() {
    const myBandsQuery = useQuery(getMyBandsQuery())

    const myBandInvitationsQuery = useQuery(getMyBandInvitationQuery())

    const invitations = myBandInvitationsQuery.data ?? []

    const bands = myBandsQuery.data ?? []

    const [isCreateModalOpen, setIsCreateModalOpen] = useState<boolean>(false)
    const [inviteBand, setInviteBand] = useState<GetMyBandResponse | null>(null)
    const [transferBand, setTransferBand] = useState<GetMyBandResponse | null>(
        null,
    )
    const [leaveBand, setLeaveBand] = useState<GetMyBandResponse | null>(null)

    const handleOnInvite = (band: GetMyBandResponse) => {
        setInviteBand(band)
    }

    const handleCreateModalOpen = () => {
        setIsCreateModalOpen(true)
    }

    const [postBand, setPostBand] = useState('')

    return (
        <div className="grid grid-cols-[minmax(0,1fr)_320px] min-h-screen">
            <div className="flex flex-col border-r border-background-low gap-6 p-6">
                <div className="flex items-start justify-between gap-4">
                    <div className="flex flex-col gap-0.5">
                        <h1 className="text-2xl font-bold text-foreground-high">
                            Bands
                        </h1>
                        <p className="text-sm text-foreground-low">
                            Manage your bands, lineups, and posts
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleCreateModalOpen}
                        className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-xl text-sm font-medium text-white shrink-0 transition-colors"
                    >
                        + Create Band
                    </button>
                </div>

                <div className="flex">
                    <h2 className="text-base font-semibold text-foreground-high">
                        My Bands ({bands.length})
                    </h2>
                </div>

                <div className="flex flex-col">
                    {inviteBand && (
                        <UserModal
                            bandId={inviteBand.id}
                            bandName={inviteBand.name}
                            memberIds={inviteBand.members.map((m) => m.userId)}
                            onClose={() => setInviteBand(null)}
                        />
                    )}

                    {transferBand && (
                        <TransferLeadershipModal
                            band={transferBand}
                            onClose={() => setTransferBand(null)}
                        />
                    )}

                    {leaveBand && (
                        <LeaveBandModal
                            band={leaveBand}
                            onClose={() => setLeaveBand(null)}
                        />
                    )}

                    {postBand && (
                        <CreatePostmodal
                            onClose={() => setPostBand('')}
                            initialBandId={postBand}
                        />
                    )}

                    {isCreateModalOpen && (
                        <CreateBandModal
                            onClose={() => setIsCreateModalOpen(false)}
                        />
                    )}

                    {myBandsQuery.isPending && (
                        <div className="text-sm text-foreground-low">
                            Loading your bands...
                        </div>
                    )}

                    {myBandsQuery.isError && (
                        <div className="text-sm text-red-500">
                            {getApiErrorMessage(myBandsQuery.error)}
                        </div>
                    )}

                    {!myBandsQuery.isError &&
                        !myBandsQuery.isPending &&
                        bands.length === 0 && (
                            <div className="text-sm text-foreground-low">
                                Currently not in any band.
                            </div>
                        )}

                    {bands.length > 0 && (
                        <div className="flex flex-col gap-4">
                            {bands.map((myBand) => (
                                <BandCard
                                    key={myBand.id}
                                    myBand={myBand}
                                    onInvite={handleOnInvite}
                                    onTransferLeadership={setTransferBand}
                                    onLeave={setLeaveBand}
                                    onPost={() => setPostBand(myBand.id)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="flex flex-col gap-4 p-6">
                <h2 className="text-base font-bold text-foreground-high">
                    Pending Invitations ({invitations.length})
                </h2>

                {myBandInvitationsQuery.isPending && (
                    <div className="text-sm text-foreground-low">
                        Loading invitations...
                    </div>
                )}

                {myBandInvitationsQuery.isError && (
                    <div className="text-sm text-red-500">
                        {getApiErrorMessage(myBandInvitationsQuery.error)}
                    </div>
                )}

                {!myBandInvitationsQuery.isError &&
                    !myBandInvitationsQuery.isPending &&
                    invitations.length === 0 && (
                        <div className="text-sm text-foreground-low">
                            No pending invitations.
                        </div>
                    )}

                {invitations.length > 0 && (
                    <div className="flex flex-col gap-4">
                        {invitations.map((myInvitation) => (
                            <BandInvitationsCard
                                key={myInvitation.invitationId}
                                bandInvitation={myInvitation}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
