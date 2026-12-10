import type { GetConversationResponse } from '#/queries/conversationQueries.tsx'
import { ConvertDateTimeToReadableSummary } from '#/utils/generalUtils.ts'
import { Link } from '@tanstack/react-router'

export function ConversationCard({
    conversation,
}: {
    conversation: GetConversationResponse
}) {
    return (
        <Link
            className="flex justify-between gap-2 rounded-xl px-3 py-2 mx-2 hover:bg-background-medium"
            to="/conversations/$conversationId"
            params={{ conversationId: conversation.conversationId }}
            activeProps={{ className: 'bg-background-medium' }}
        >
            <div className="flex-col flex-1 flex min-w-0">
                <p className="truncate font-semibold text-md">
                    {conversation.conversationName}
                </p>

                {conversation.latestSender != null &&
                    conversation.latestMessage != null && (
                        <p className="truncate text-sm text-foreground-low">
                            {conversation.latestSender}:{' '}
                            {conversation.latestMessage}
                        </p>
                    )}
            </div>

            <div className="shrink-0 text-right">
                {conversation.latestDate != null && (
                    <time className="text-xs text-foreground-low">
                        {ConvertDateTimeToReadableSummary(
                            conversation.latestDate,
                        )}
                    </time>
                )}
            </div>
        </Link>
    )
}
// shgrink-0 dont steal width from me its locked
// min-w-0 wrap the parent if the child are too much
// this only not extend the parent but not the child
