import { useContext, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import {
    Crown,
    Ellipsis,
    PenLine,
    UserRoundPlus,
    UserRoundX,
} from 'lucide-react'
import {
    type GetGroupDetailsResponse,
    useLeaveGroup,
    useRemoveGroupMember,
    useTransferGroupOwnership,
    useUpdateGroup,
} from '#/queries/conversationQueries.tsx'
import { InviteGroupMemberModal } from '#/components/InviteGroupMemberModal.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { AuthContext } from '#/contexts/authContext.tsx'

type GroupDetailsProps = {
    groupDetails: GetGroupDetailsResponse
}

export function GroupDetails(props: GroupDetailsProps) {
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
    const members = props.groupDetails.userGroupChatDetails

    // rename // remove mmeber/ transfer ownership // leavegroup

    const [isMenuOpen, setIsMenuOpen] = useState<string | null>(null)

    const removeGroupMember = useRemoveGroupMember()
    const transferOwnership = useTransferGroupOwnership()

    const leaveGroup = useLeaveGroup()

    const [isEditingName, setIsEditingName] = useState(false)
    const [name, setName] = useState('')

    const updateGroup = useUpdateGroup()

    const actionError =
        removeGroupMember.error ?? transferOwnership.error ?? updateGroup.error

    const handleUpdateGroup = () => {
        if (!name.trim()) {
            return
        }
        updateGroup.mutate(
            {
                conversationId: props.groupDetails.conversationId,
                request: { name: name.trim() },
            },
            {
                onSuccess: () => {
                    setIsEditingName(false)
                },
            },
        )
    }

    const auth = useContext(AuthContext)
    const handleRemoveGroupMember = () => {
        if (!isMenuOpen) {
            return
        }
        removeGroupMember.mutate(
            {
                conversationId: props.groupDetails.conversationId,
                userId: isMenuOpen,
            },
            {
                onSuccess: () => {
                    setIsMenuOpen(null)
                },
            },
        )
    }

    const handleTransferOwnership = () => {
        if (!isMenuOpen) {
            return
        }
        transferOwnership.mutate(
            {
                conversationId: props.groupDetails.conversationId,
                request: { newOwnerUserId: isMenuOpen },
            },
            {
                onSuccess: () => {
                    setIsMenuOpen(null)
                },
            },
        )
    }

    const navigate = useNavigate()
    const handleLeaveGroup = () => {
        leaveGroup.mutate(props.groupDetails.conversationId, {
            onSuccess: () => {
                navigate({ to: '/conversations' })
            },
        })
    }

    return (
        <div className="shrink-0 w-64 border-l border-background-low flex flex-col justify-between bg-background-high">
            <div className="flex flex-col">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] p-5 gap-y-3">
                    {isEditingName ? (
                        <div className="col-span-2 flex flex-col gap-2">
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-2.5 py-1.5 text-sm"
                            />
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={
                                        updateGroup.isPending || !name.trim()
                                    }
                                    onClick={handleUpdateGroup}
                                    className="rounded-lg bg-purple-600 px-3 py-1 text-xs font-medium text-white hover:bg-purple-700 disabled:opacity-50"
                                >
                                    {updateGroup.isPending
                                        ? 'Saving...'
                                        : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    disabled={updateGroup.isPending}
                                    onClick={() => setIsEditingName(false)}
                                    className="rounded-lg bg-background-medium px-3 py-1 text-xs font-medium text-foreground-medium hover:bg-background-low disabled:opacity-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="col-span-2 grid grid-cols-subgrid items-center w-full gap-2">
                            <p className="font-bold text-lg text-foreground-high truncate">
                                {props.groupDetails.name}
                            </p>

                            {props.groupDetails.isOwner && (
                                <button
                                    type="button"
                                    aria-label="Rename group"
                                    className="text-foreground-low hover:text-foreground-high"
                                    onClick={() => {
                                        setName(props.groupDetails.name)
                                        setIsEditingName(true)
                                    }}
                                >
                                    <PenLine className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                    <div className="col-span-2 grid grid-cols-subgrid items-center w-full">
                        <p className="text-xs font-medium text-foreground-low">
                            Members ({members.length})
                        </p>
                        {props.groupDetails.isOwner && (
                            <button
                                type="button"
                                onClick={() => setIsInviteModalOpen(true)}
                                aria-label="Invite member"
                                className="text-foreground-low hover:text-foreground-high"
                            >
                                <UserRoundPlus className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>
                {actionError && (
                    <p className="px-5 text-xs text-red-500">
                        {getApiErrorMessage(actionError)}
                    </p>
                )}
                <div className="flex flex-col gap-2 px-5 pb-5">
                    {members.map((detail) => {
                        return (
                            <div
                                key={detail.userId}
                                className="flex items-center justify-between gap-2 relative rounded-xl bg-background-medium px-3 py-2"
                            >
                                <Link
                                    to="/users/$userId"
                                    params={{ userId: detail.userId }}
                                    className="truncate text-sm font-medium text-foreground-high hover:underline"
                                >
                                    {detail.displayName}
                                </Link>
                                {props.groupDetails.isOwner &&
                                    detail.userId != auth?.user?.id && (
                                        <button
                                            type="button"
                                            className="text-foreground-low hover:text-foreground-high"
                                            onClick={() =>
                                                setIsMenuOpen(detail.userId)
                                            }
                                        >
                                            <Ellipsis className="h-4 w-4" />
                                        </button>
                                    )}
                                {isMenuOpen === detail.userId && (
                                    <>
                                        <div
                                            className="fixed inset-0 z-10"
                                            onClick={() => setIsMenuOpen(null)}
                                        ></div>

                                        <div className="absolute bottom-full right-0 z-20 mb-1 rounded-xl border border-background-low bg-background-high p-1 text-sm shadow-md grid grid-cols-[auto_1fr]">
                                            <button
                                                type="button"
                                                className="p-2 grid col-span-2 grid-cols-subgrid items-center gap-2 rounded-lg whitespace-nowrap hover:bg-background-medium"
                                                onClick={
                                                    handleRemoveGroupMember
                                                }
                                            >
                                                <UserRoundX className="h-4 w-4" />
                                                <p>Remove Group Member</p>
                                            </button>
                                            <button
                                                type="button"
                                                className="p-2 grid col-span-2 grid-cols-subgrid items-center gap-2 rounded-lg whitespace-nowrap hover:bg-background-medium"
                                                onClick={
                                                    handleTransferOwnership
                                                }
                                            >
                                                <Crown className="h-4 w-4" />
                                                <p>Transfer Ownership</p>
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>

            <div className="flex flex-col">
                {leaveGroup.isError && (
                    <p className="px-5 py-2 text-xs text-red-500">
                        {getApiErrorMessage(leaveGroup.error)}
                    </p>
                )}
                <button
                    type="button"
                    disabled={leaveGroup.isPending}
                    onClick={handleLeaveGroup}
                    className="border-t border-background-low p-3 text-sm font-medium text-red-500 hover:bg-red-500/10 disabled:opacity-50 transition-colors"
                >
                    {leaveGroup.isPending ? 'Leaving group...' : 'Leave Group'}
                </button>
            </div>

            {isInviteModalOpen && (
                <InviteGroupMemberModal
                    conversationId={props.groupDetails.conversationId}
                    groupName={props.groupDetails.name}
                    memberIds={members.map((m) => m.userId)}
                    onClose={() => setIsInviteModalOpen(false)}
                />
            )}
        </div>
    )
}
