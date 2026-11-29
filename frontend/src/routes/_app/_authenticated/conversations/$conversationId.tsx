import { createFileRoute } from '@tanstack/react-router'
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
        <div className="h-full flex">
            <div className="flex-1 flex flex-col gap-5 min-w-0">
                <div className="flex justify-between border-b border-foreground-low">
                    <div className="flex flex-col p-5">
                        {conversationQueries.isPending && (
                            <div>Loading ...</div>
                        )}

                        {conversationQueries.isError && (
                            <div>
                                {getApiErrorMessage(conversationQueries.error)}
                            </div>
                        )}
                        {!conversationQueries.isPending &&
                            !conversationQueries.isError &&
                            !conversation && <div>No Conversation Found</div>}

                        {!conversationQueries.isPending &&
                            !conversationQueries.isError &&
                            conversation && (
                                <>
                                    <label className="font-bold text-2xl">
                                        {conversation?.conversationName}
                                    </label>
                                    <div className="flex gap-2">
                                        {isGroup && groupDetails && (
                                            <>
                                                <p>
                                                    {members.length}
                                                    Members
                                                </p>
                                                <p>*</p>
                                            </>
                                        )}
                                        {conversation && (
                                            <p className="first-letter:uppercase">
                                                {conversation.conversationType}{' '}
                                                Chat
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                    </div>
                    {isGroup && groupDetails && (
                        <div className="flex">
                            <button
                                className="p-2"
                                onClick={() => setOpenConvoTab(!openConvoTab)}
                            >
                                Toggle
                            </button>
                        </div>
                    )}
                </div>

                <div className="overflow-y-auto gap-3 flex-1 flex-col min-h-0 flex border-t-0 border-foreground-low p-4">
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
                            className="self-center text-sm text-foreground-low hover:underline disabled:opacity-50"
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
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex bg-background-medium gap-2 p-2 rounded-2xl items-center max-w-[70%]  ${message.senderUserId === auth?.user?.id ? 'self-end flex-row-reverse' : 'self-start'}`}
                        >
                            <div className="flex shrink-0  bg-background-low rounded-full items-center justify-center h-10 w-10 ">
                                {message.senderDisplayName.substring(0, 1)}
                            </div>
                            <div className="flex-col flex min-w-0">
                                <p>{message.senderDisplayName}</p>
                                <p className="wrap-break-word whitespace-pre-wrap">
                                    {message.text}
                                </p>
                            </div>
                        </div>
                    ))}
                    <div ref={bottomRef} />
                </div>
                <div className="shrink-0">
                    {conversation?.canAcceptRequest ? (
                        <div className="flex w-full items-center justify-center">
                            <button
                                type="button"
                                className="rounded-2xl p-3 bg-background-low"
                                onClick={handleRespondToDirectRequest}
                            >
                                accept{' '}
                            </button>
                        </div>
                    ) : (
                        <>
                            {sendMessage.isError && (
                                <p className="text-sm text-red-500">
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
                                className="flex-1 w-full resize-none max-h-36 overflow-y-auto rounded-2xl bg-background-low px-4 py-2"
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
