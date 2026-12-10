import { createFileRoute } from '@tanstack/react-router'
import { useContext } from 'react'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { ExternalLink, MapPin, PenLine, Star } from 'lucide-react'
import { AuthContext } from '#/contexts/authContext.tsx'
import { getPublicProfileQuery } from '#/queries/userQueries.tsx'
import { getUserPostsQuery } from '#/queries/postQueries.ts'
import { PostCard } from '#/components/PostCard.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

export const Route = createFileRoute('/_app/users/$userId')({
    component: PublicProfilePage,
})

function PublicProfilePage() {
    const { userId } = Route.useParams()
    const auth = useContext(AuthContext)
    const isOwnProfile = auth?.user?.id === userId

    const profileQuery = useQuery(getPublicProfileQuery(userId))
    const profile = profileQuery.data

    const postsQuery = useInfiniteQuery(
        getUserPostsQuery(userId, auth?.user?.id),
    )
    const posts = postsQuery.data?.pages.flatMap((page) => page.posts) ?? []

    if (profileQuery.isPending) {
        return (
            <div className="p-6 text-sm text-foreground-low">
                Loading profile...
            </div>
        )
    }

    if (profileQuery.isError) {
        return (
            <div className="p-6 text-sm text-red-500">
                {getApiErrorMessage(profileQuery.error)}
            </div>
        )
    }

    if (!profile) {
        return (
            <div className="p-6 text-sm text-foreground-low">
                Profile not found.
            </div>
        )
    }

    const locationText = [
        profile.location.city,
        profile.location.provinceState,
        profile.location.country,
    ]
        .filter((part) => part.trim() !== '')
        .join(', ')

    return (
        <div className="min-h-screen bg-background-high p-6">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                <section className="flex flex-col gap-5 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                    <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-2xl font-bold text-purple-700 dark:text-purple-300">
                                {profile.displayName.slice(0, 1).toUpperCase()}
                            </div>
                            <div className="flex flex-col gap-1 min-w-0">
                                <h1 className="truncate text-2xl font-bold text-foreground-high">
                                    {profile.displayName}
                                </h1>
                                <p className="text-sm text-foreground-low">
                                    {profile.firstName} {profile.lastName}
                                </p>
                                {locationText && (
                                    <p className="flex items-center gap-1.5 text-sm text-foreground-medium">
                                        <MapPin className="h-4 w-4 shrink-0 text-foreground-low" />
                                        <span>{locationText}</span>
                                    </p>
                                )}
                            </div>
                        </div>

                        {isOwnProfile && (
                            <button
                                type="button"
                                // TODO: wire up Edit Profile modal/form
                                onClick={() => {}}
                                className="flex shrink-0 items-center gap-2 rounded-xl bg-purple-600 hover:bg-purple-700 px-4 py-2 text-sm font-medium text-white transition-colors"
                            >
                                <PenLine className="h-4 w-4" />
                                <span>Edit Profile</span>
                            </button>
                        )}
                    </div>

                    {profile.description && (
                        <>
                            <hr className="border-t border-background-low" />
                            <div className="flex flex-col gap-1">
                                <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground-low">
                                    About
                                </h2>
                                <p className="text-sm whitespace-pre-wrap text-foreground-medium">
                                    {profile.description}
                                </p>
                            </div>
                        </>
                    )}
                </section>

                <section className="flex flex-col gap-5 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                    <div className="flex flex-col gap-2.5">
                        <h2 className="text-base font-semibold text-foreground-high">
                            Instruments
                        </h2>
                        {profile.instruments.length > 0 ? (
                            <ul className="flex flex-wrap gap-2">
                                {profile.instruments.map((instrument) => (
                                    <li
                                        key={instrument.id}
                                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-medium ${
                                            instrument.isMain
                                                ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                                                : 'bg-background-low text-foreground-high'
                                        }`}
                                    >
                                        {instrument.isMain && (
                                            <Star className="h-3.5 w-3.5 fill-purple-500 text-purple-500" />
                                        )}
                                        <span>{instrument.name}</span>
                                        {instrument.isMain && (
                                            <span className="opacity-80">
                                                (Main)
                                            </span>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-foreground-low">
                                No instruments listed.
                            </p>
                        )}
                    </div>

                    <hr className="border-t border-background-low" />

                    <div className="flex flex-col gap-2.5">
                        <h2 className="text-base font-semibold text-foreground-high">
                            Genres
                        </h2>
                        {profile.genres.length > 0 ? (
                            <ul className="flex flex-wrap gap-2">
                                {profile.genres.map((genre) => (
                                    <li
                                        key={genre.id}
                                        className="rounded-full bg-purple-500/15 px-3.5 py-1 text-xs font-medium text-purple-700 dark:text-purple-300"
                                    >
                                        {genre.name}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-foreground-low">
                                No genres listed.
                            </p>
                        )}
                    </div>
                </section>

                <section className="flex flex-col gap-3 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                    <h2 className="text-base font-semibold text-foreground-high">
                        Social Links
                    </h2>
                    {profile.socialLinks.length > 0 ? (
                        <ul className="flex flex-col gap-2">
                            {profile.socialLinks.map((link, index) => (
                                <li key={`${link.platform}-${index}`}>
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center justify-between gap-3 rounded-xl bg-background-low px-4 py-2.5 text-sm hover:opacity-90 transition-opacity"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="shrink-0 font-semibold text-foreground-high">
                                                {link.platform}
                                            </span>
                                            <span className="truncate text-foreground-low">
                                                {link.url}
                                            </span>
                                        </div>
                                        <ExternalLink className="h-4 w-4 shrink-0 text-foreground-low" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-sm text-foreground-low">
                            No social links added.
                        </p>
                    )}
                </section>

                <section className="flex flex-col gap-4">
                    <h2 className="text-base font-semibold text-foreground-high">
                        Posts
                    </h2>

                    {postsQuery.isPending && (
                        <div className="rounded-2xl border border-background-low bg-background-medium p-5 text-sm text-foreground-low">
                            Loading posts...
                        </div>
                    )}

                    {postsQuery.isError && (
                        <div className="rounded-2xl border border-background-low bg-background-medium p-5 text-sm text-red-500">
                            {getApiErrorMessage(postsQuery.error)}
                        </div>
                    )}

                    {!postsQuery.isPending &&
                        !postsQuery.isError &&
                        posts.length === 0 && (
                            <div className="rounded-2xl border border-background-low bg-background-medium p-6 text-sm text-foreground-low">
                                No posts yet.
                            </div>
                        )}

                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}

                    {postsQuery.hasNextPage && (
                        <button
                            type="button"
                            onClick={() => postsQuery.fetchNextPage()}
                            disabled={postsQuery.isFetchingNextPage}
                            className="self-center rounded-xl border border-background-low bg-background-medium px-4 py-2 text-sm font-medium text-foreground-high hover:bg-background-low disabled:opacity-50 transition-colors"
                        >
                            {postsQuery.isFetchingNextPage
                                ? 'Loading more...'
                                : 'Load More'}
                        </button>
                    )}
                </section>
            </div>
        </div>
    )
}
