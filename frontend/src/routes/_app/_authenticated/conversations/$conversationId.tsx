import { createFileRoute, Link } from '@tanstack/react-router'
import type { KeyboardEvent } from 'react'
import { useContext, useEffect, useRef, useState } from 'react'
import {
    getConversationMessagesQuery,
    getConversationsQuery,
    getGroupDetailsQuery,
    useRespondToDirectRequest,
    useSendMessage,
} from '#/queries/conversationQueries.tsx'

import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { GroupDetails } from '#/components/GroupDetails.tsx'
import { AuthContext } from '#/contexts/authContext.tsx'

export const Route = createFileRoute(
    '/_app/_authenticated/conversations/$conversationId',
)({
    component: RouteComponent,
})

function RouteComponent() {
    const [openConvoTab, setOpenConvoTab] = useState<boolean>(false)
    const { conversationId } = Route.useParams()

    const conversationQueries = useQuery(getConversationsQuery())
    const conversation = conversationQueries.data?.conversations.find(
        (c) => c.conversationId === conversationId,
    )

    const auth = useContext(AuthContext)

    const isGroup = conversation?.conversationType === 'Group'

    const groupDetailsQuery = useQuery({
        ...getGroupDetailsQuery(conversationId),
        enabled: isGroup,
    })

    const groupDetails = groupDetailsQuery.data
    const members = groupDetails?.userGroupChatDetails ?? []

    const {
        data,
        isPending,
        hasNextPage,
        fetchNextPage,
        isFetchingNextPage,
        error,
        isError,
    } = useInfiniteQuery(
        getConversationMessagesQuery({ conversationId: conversationId }),
    )

    const sendMessage = useSendMessage()

    const messages = [...(data?.pages ?? [])]
        .reverse()
        .flatMap((pages) => pages.messages)

    const latestMessage = messages[messages.length - 1]?.id
    const bottomRef = useRef<HTMLDivElement>(null)
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [conversationId, latestMessage])

    const [text, setText] = useState('')

    const handleSendMessage = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            if (!text.trim() || sendMessage.isPending) {
                return
            }
            const textArea = e.currentTarget

            sendMessage.mutate(
                {
                    conversationId: conversationId,
                    request: {
                        text: text.trim(),
                        clientMessageId: crypto.randomUUID(),
                    },
                },
                {
                    onSuccess: () => {
                        setText('')
                        textArea.style.height = ''
                    },
                },
            )
        }
    }

    const respondToDirectRequest = useRespondToDirectRequest()

    const handleRespondToDirectRequest = () => {
        respondToDirectRequest.mutate(conversationId)
    }

    return (
        <div className="h-full flex bg-background-high">
            <div className="flex-1 flex flex-col min-w-0">
                <div className="flex justify-between items-center border-b border-background-low px-5 py-4">
                    <div className="flex flex-col">
                        {conversationQueries.isPending && (
                            <div className="text-sm text-foreground-low">
                                Loading...
                            </div>
                        )}

                        {conversationQueries.isError && (
                            <div className="text-sm text-red-500">
                                {getApiErrorMessage(conversationQueries.error)}
                            </div>
                        )}
                        {!conversationQueries.isPending &&
                            !conversationQueries.isError &&
                            !conversation && (
                                <div className="text-sm text-foreground-low">
                                    No Conversation Found
                                </div>
                            )}

                        {!conversationQueries.isPending &&
                            !conversationQueries.isError &&
                            conversation && (
                                <>
                                    <h2 className="font-bold text-xl text-foreground-high">
                                        {conversation.conversationName}
                                    </h2>
                                    <div className="flex gap-1.5 text-xs text-foreground-low">
                                        {isGroup && groupDetails && (
                                            <>
                                                <p>
                                                    {members.length} Members
                                                </p>
                                                <p>·</p>
                                            </>
                                        )}
                                        <p className="first-letter:uppercase">
                                            {conversation.conversationType} Chat
                                        </p>
                                    </div>
                                </>
                            )}
                    </div>
                    {isGroup && groupDetails && (
                        <button
                            type="button"
                            className="rounded-xl bg-background-medium px-3 py-1.5 text-sm font-medium text-foreground-high hover:bg-background-low transition-colors"
                            onClick={() => setOpenConvoTab(!openConvoTab)}
                        >
                            {openConvoTab ? 'Hide Info' : 'Group Info'}
                        </button>
                    )}
                </div>

                <div className="overflow-y-auto gap-3 flex-1 flex-col min-h-0 flex p-5">
                    {isPending && (
                        <p className="text-sm text-foreground-low">
                            Loading messages...
                        </p>
                    )}

                    {isError && (
                        <p className="text-sm text-red-500">
                            {getApiErrorMessage(error)}
                        </p>
                    )}
                    {hasNextPage && (
                        <button
                            type="button"
                            disabled={isFetchingNextPage}
                            onClick={() => fetchNextPage()}
                            className="self-center text-xs font-medium text-foreground-low hover:underline disabled:opacity-50"
                        >
                            {isFetchingNextPage
                                ? 'Loading older messages...'
                                : 'Load older messages'}
                        </button>
                    )}
                    {!isPending && !isError && messages.length === 0 && (
                        <p className="text-sm text-foreground-low">
                            No messages yet
                        </p>
                    )}
                    {messages.map((message) => {
                        const isMine = message.senderUserId === auth?.user?.id
                        return (
                            <div
                                key={message.id}
                                className={`flex gap-2.5 px-3 py-2 rounded-2xl items-start max-w-[70%] ${
                                    isMine
                                        ? 'self-end flex-row-reverse bg-purple-500/15'
                                        : 'self-start bg-background-medium'
                                }`}
                            >
                                <div className="flex shrink-0 bg-background-low text-xs font-semibold text-foreground-high rounded-full items-center justify-center h-8 w-8 mt-0.5">
                                    {message.senderDisplayName
                                        .substring(0, 1)
                                        .toUpperCase()}
                                </div>
                                <div className="flex-col flex min-w-0">
                                    <Link
                                        to="/users/$userId"
                                        params={{
                                            userId: message.senderUserId,
                                        }}
                                        className="text-xs font-semibold text-foreground-medium hover:underline"
                                    >
                                        {message.senderDisplayName}
                                    </Link>
                                    <p className="text-sm text-foreground-high wrap-break-word whitespace-pre-wrap">
                                        {message.text}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                    <div ref={bottomRef} />
                </div>
                <div className="shrink-0 border-t border-background-low p-3">
                    {conversation?.canAcceptRequest ? (
                        <div className="flex w-full items-center justify-center">
                            <button
                                type="button"
                                className="rounded-xl px-4 py-2 text-sm font-medium bg-purple-600 text-white hover:bg-purple-700 transition-colors"
                                onClick={handleRespondToDirectRequest}
                            >
                                Accept Request
                            </button>
                        </div>
                    ) : (
                        <>
                            {sendMessage.isError && (
                                <p className="text-sm text-red-500 mb-2">
                                    {getApiErrorMessage(sendMessage.error)}
                                </p>
                            )}
                            <textarea
                                value={text}
                                rows={1}
                                onChange={(e) => {
                                    setText(e.target.value)
                                    e.currentTarget.style.height = 'auto'
                                    e.currentTarget.style.height = `${e.currentTarget.scrollHeight}px`
                                }}
                                placeholder="Type a message..."
                                className="flex-1 w-full resize-none max-h-36 overflow-y-auto rounded-xl border border-background-low bg-background-medium px-4 py-2.5 text-sm text-foreground-high placeholder:text-foreground-low focus:border-purple-500 focus:outline-none"
                                onKeyDown={handleSendMessage}
                            ></textarea>
                        </>
                    )}
                </div>
            </div>

            {openConvoTab && groupDetails && (
                <GroupDetails groupDetails={groupDetails} />
            )}
        </div>
    )
}
