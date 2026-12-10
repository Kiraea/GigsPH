import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { X } from 'lucide-react'
import { getUsersQuery } from '#/queries/userQueries.tsx'
import { useSendInvitation } from '#/queries/bandQueries.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { Modal } from '#/components/Modal.tsx'

type UserModalProps = {
    onClose: () => void
    bandId: string
    bandName: string
    memberIds: string[]
}

export function UserModal(props: UserModalProps) {
    const [search, setSearch] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [pendingIds, setPendingIds] = useState<string[]>([])
    const [invitedIds, setInvitedIds] = useState<string[]>([])

    const usersResponse = useQuery(getUsersQuery(debouncedSearch))
    const sendInvitation = useSendInvitation()

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search)
        }, 400)

        return () => {
            clearTimeout(timer)
        }
    }, [search])

    const users = usersResponse.data?.users ?? []

    const handleInvite = (userId: string) => {
        if (
            pendingIds.includes(userId) ||
            invitedIds.includes(userId) ||
            props.memberIds.includes(userId)
        ) {
            return
        }

        setPendingIds((prev) => [...prev, userId])
        sendInvitation.mutate(
            {
                bandId: props.bandId,
                request: { toId: userId },
            },
            {
                onSuccess: () => {
                    setInvitedIds((prev) => [...prev, userId])
                },
                onSettled: () => {
                    setPendingIds((prev) => prev.filter((a) => a !== userId))
                },
            },
        )
    }

    return (
        <Modal onClose={props.onClose}>
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                    Invite to {props.bandName}
                </h2>
                <button
                    type="button"
                    onClick={props.onClose}
                    aria-label="Close"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search musicians by name..."
                className="w-full rounded-xl border border-foreground-low/30 px-3 py-2"
            />

            {sendInvitation.isError && (
                <p className="text-sm text-red-500">
                    {getApiErrorMessage(sendInvitation.error)}
                </p>
            )}

            <div className="flex max-h-72 flex-col gap-2 overflow-y-auto">
                {usersResponse.isPending && (
                    <p className="text-sm text-foreground-low">Loading...</p>
                )}

                {usersResponse.isError && (
                    <p className="text-sm text-red-500">
                        {getApiErrorMessage(usersResponse.error)}
                    </p>
                )}

                {!usersResponse.isPending &&
                    !usersResponse.isError &&
                    users.length === 0 && (
                        <p className="text-sm text-foreground-low">
                            No users found
                        </p>
                    )}

                {users.map((user) => {
                    const isMember = props.memberIds.includes(user.id)
                    const isPending = pendingIds.includes(user.id)
                    const isInvited = invitedIds.includes(user.id)

                    let buttonText = 'Invite'
                    if (isMember) buttonText = 'Member'
                    else if (isInvited) buttonText = 'Invited'
                    else if (isPending) buttonText = 'Inviting...'

                    return (
                        <div
                            key={user.id}
                            className="flex items-center justify-between rounded-xl bg-background-medium p-3"
                        >
                            <div>
                                <Link
                                    to="/users/$userId"
                                    params={{ userId: user.id }}
                                    onClick={props.onClose}
                                    className="font-medium hover:underline"
                                >
                                    {user.displayName}
                                </Link>
                                {user.instruments.length > 0 && (
                                    <p className="text-xs text-foreground-low">
                                        {user.instruments
                                            .map((ins) => ins.name)
                                            .join(', ')}
                                    </p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => handleInvite(user.id)}
                                disabled={isInvited || isPending || isMember}
                                className="rounded-full bg-purple-300 px-3 py-1 text-sm text-neutral-900 disabled:opacity-50"
                            >
                                {buttonText}
                            </button>
                        </div>
                    )
                })}
            </div>
        </Modal>
    )
}
