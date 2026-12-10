import { createFileRoute, useNavigate } from '@tanstack/react-router'
export const Route = createFileRoute('/_app/feed')({
    component: FeedPage,
})

import { PostCard } from '#/components/PostCard.tsx'
import { useContext, useState } from 'react'
import { AuthContext } from '#/contexts/authContext.tsx'
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { getPublicPostQuery } from '#/queries/postQueries.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { CreatePostmodal } from '#/components/CreatePostmodal.tsx'
import axios from 'axios'

function FeedPage() {
    const auth = useContext(AuthContext)
    const {
        data,
        isPending,
        isError,
        error,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
    } = useInfiniteQuery(getPublicPostQuery(auth?.user?.id))

    const [isCreateModalopen, setIsCreateModalopen] = useState(false)

    const posts = data?.pages.flatMap((page) => page.posts ?? []) ?? []
    const navigate = useNavigate()

    const userInitial = (auth?.user?.displayName?.[0] ?? '?').toUpperCase()

    const handleShareClick = () => {
        if (!auth?.isLoggedIn) {
            navigate({ to: '/login' })
            return
        }
        setIsCreateModalopen(true)
    }
    const queryClient = useQueryClient()
    const handleFetchNextPage = async () => {
        const result = await fetchNextPage()
        if (result.isError && axios.isAxiosError(result.error)) {
            const code = result.error?.response?.data.title
            if (
                code === 'Feed.Expired' ||
                code === 'Feed.InvalidCursor' ||
                code === 'Feed.OwnerMismatch'
            ) {
                await queryClient.resetQueries({
                    queryKey: ['posts', auth?.user?.id || 'anonymous'],
                })
            }
        }
    }

    return (
        <div className="min-h-screen grid grid-cols-3 bg-background-high">
            <div className="col-span-2 col-start-1 flex items-start justify-center p-5">
                <div className="flex flex-col w-full max-w-180 justify-center gap-5">
                    <div className="flex p-5 max-w-180 shadow rounded-2xl w-full items-center gap-3">
                        <div className="h-12 w-12 shrink-0 rounded-full bg-background-low flex items-center justify-center font-semibold">
                            {userInitial}
                        </div>
                        <button
                            type="button"
                            className="flex-1 bg-background-medium rounded-2xl px-4 py-2 text-start text-foreground-low"
                            onClick={handleShareClick}
                        >
                            Share a clip!
                        </button>
                        {isCreateModalopen && (
                            <CreatePostmodal
                                onClose={() => setIsCreateModalopen(false)}
                            />
                        )}
                    </div>

                    {isPending && (
                        <div className="text-sm text-foreground-low">
                            Loading...
                        </div>
                    )}

                    {isError && (
                        <div className="text-sm text-red-500">
                            {getApiErrorMessage(error)}
                        </div>
                    )}

                    {!isPending && !isError && posts.length == 0 && (
                        <div className="text-sm text-foreground-low">
                            No Posts Available
                        </div>
                    )}

                    {posts.map((post) => {
                        return <PostCard key={post.id} post={post} />
                    })}

                    {hasNextPage && (
                        <button
                            type="button"
                            className="self-center bg-background-medium px-4 py-2 rounded-xl text-sm font-medium disabled:opacity-50"
                            disabled={isFetchingNextPage}
                            onClick={() => handleFetchNextPage()}
                        >
                            {isFetchingNextPage
                                ? 'Fetching Next Page...'
                                : 'Load More'}
                        </button>
                    )}
                </div>
            </div>
            <div className="col-start-3 bg-background-high"></div>
        </div>
    )
}
