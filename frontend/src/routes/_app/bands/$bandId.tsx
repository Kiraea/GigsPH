import { createFileRoute, Link } from '@tanstack/react-router'
import { useContext, useState } from 'react'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import {
    ArrowLeft,
    Calendar,
    Crown,
    LogOut,
    Music,
    Plus,
    Star,
    UserPlus,
    Users,
} from 'lucide-react'
import { AuthContext } from '#/contexts/authContext.tsx'
import {
    getBandQuery,
    type GetMyBandResponse,
} from '#/queries/bandQueries.tsx'
import { getBandPostsQuery } from '#/queries/postQueries.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { CreatePostmodal } from '#/components/CreatePostmodal.tsx'
import { UserModal } from '#/components/UserModal.tsx'
import { TransferLeadershipModal } from '#/components/TransferLeadershipModal.tsx'
import { LeaveBandModal } from '#/components/LeaveBandModal.tsx'
import { PostCard } from '#/components/PostCard.tsx'

export const Route = createFileRoute('/_app/bands/$bandId')({
    component: BandProfilePage,
})

function formatBandDate(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso

    return date.toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
    })
}

function BandProfilePage() {
    const { bandId } = Route.useParams()
    const auth = useContext(AuthContext)
    const currentUserId = auth?.user?.id ?? null

    const bandQuery = useQuery(getBandQuery(bandId))
    const band = bandQuery.data

    const postsQuery = useInfiniteQuery(
        getBandPostsQuery(bandId, auth?.user?.id),
    )
    const posts = postsQuery.data?.pages.flatMap((page) => page.posts) ?? []

    const [isPostModalOpen, setIsPostModalOpen] = useState(false)
    const [isInviteModalOpen, setIsInviteModalOpen] = useState(false)
    const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)
    const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false)

    if (bandQuery.isPending) {
        return (
            <div className="min-h-screen bg-background-high p-6 text-sm text-foreground-low">
                Loading band...
            </div>
        )
    }

    if (bandQuery.isError) {
        return (
            <div className="min-h-screen bg-background-high p-6">
                <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-2xl border border-background-low bg-background-medium p-6">
                    <p className="text-sm text-red-500">
                        {getApiErrorMessage(bandQuery.error)}
                    </p>
                    <Link
                        to={auth?.isLoggedIn ? '/bands' : '/'}
                        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-purple-600 hover:underline dark:text-purple-400"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>
                            {auth?.isLoggedIn ? 'Back to Bands' : 'Back to Home'}
                        </span>
                    </Link>
                </div>
            </div>
        )
    }

    if (!band) {
        return (
            <div className="min-h-screen bg-background-high p-6 text-sm text-foreground-low">
                Band not found.
            </div>
        )
    }

    const myMembership = currentUserId
        ? band.members.find((m) => m.userId === currentUserId) ?? null
        : null
    const isMember = myMembership !== null
    const isLeader = myMembership?.role === 'Leader'
    const hasOtherMembers = band.members.length > 1

    const myBandForModals: GetMyBandResponse | null = myMembership
        ? {
              ...band,
              myRole: myMembership.role,
          }
        : null

    // Collect unique instruments across all members so visitors can see the band's setup at a glance
    const bandInstrumentMap = new Map<
        string,
        { id: string; name: string; count: number }
    >()
    for (const member of band.members) {
        for (const instrument of member.instruments) {
            const existing = bandInstrumentMap.get(instrument.id)
            if (existing) {
                existing.count += 1
            } else {
                bandInstrumentMap.set(instrument.id, {
                    id: instrument.id,
                    name: instrument.name,
                    count: 1,
                })
            }
        }
    }
    const bandInstruments = Array.from(bandInstrumentMap.values()).sort(
        (a, b) => b.count - a.count || a.name.localeCompare(b.name),
    )

    return (
        <div className="min-h-screen bg-background-high p-6">
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
                {isPostModalOpen && (
                    <CreatePostmodal
                        onClose={() => setIsPostModalOpen(false)}
                        initialBandId={band.id}
                    />
                )}

                {isInviteModalOpen && (
                    <UserModal
                        bandId={band.id}
                        bandName={band.name}
                        memberIds={band.members.map((m) => m.userId)}
                        onClose={() => setIsInviteModalOpen(false)}
                    />
                )}

                {isTransferModalOpen && myBandForModals && (
                    <TransferLeadershipModal
                        band={myBandForModals}
                        onClose={() => setIsTransferModalOpen(false)}
                    />
                )}

                {isLeaveModalOpen && myBandForModals && (
                    <LeaveBandModal
                        band={myBandForModals}
                        onClose={() => setIsLeaveModalOpen(false)}
                    />
                )}

                <Link
                    to={auth?.isLoggedIn ? '/bands' : '/'}
                    className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground-low hover:text-foreground-high transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    <span>{auth?.isLoggedIn ? 'Back to Bands' : 'Back to Home'}</span>
                </Link>

                {/* Band Header Card */}
                <section className="flex flex-col gap-5 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-purple-500/15 text-2xl font-bold text-purple-700 dark:text-purple-300">
                                {band.name.slice(0, 1).toUpperCase()}
                            </div>

                            <div className="flex flex-col gap-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h1 className="truncate text-2xl font-bold text-foreground-high">
                                        {band.name}
                                    </h1>
                                    {myMembership && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                                            {isLeader && (
                                                <Crown className="h-3 w-3 fill-amber-400 text-amber-500" />
                                            )}
                                            {myMembership.role}
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground-low">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Users className="h-4 w-4 shrink-0" />
                                        {band.memberCount}{' '}
                                        {band.memberCount === 1
                                            ? 'member'
                                            : 'members'}
                                    </span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Calendar className="h-4 w-4 shrink-0" />
                                        Formed {formatBandDate(band.createdAt)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {isMember && (
                            <button
                                type="button"
                                onClick={() => setIsPostModalOpen(true)}
                                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 px-4 py-2 text-sm font-medium text-white transition-colors"
                            >
                                <Plus className="h-4 w-4" />
                                <span>Post As Band</span>
                            </button>
                        )}
                    </div>

                    {band.description && (
                        <>
                            <hr className="border-t border-background-low" />
                            <div className="flex flex-col gap-1">
                                <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground-low">
                                    About
                                </h2>
                                <p className="text-sm whitespace-pre-wrap text-foreground-medium">
                                    {band.description}
                                </p>
                            </div>
                        </>
                    )}

                    {isMember && (
                        <>
                            <hr className="border-t border-background-low" />
                            <div className="flex flex-wrap items-center gap-2">
                                {isLeader && (
                                    <button
                                        type="button"
                                        onClick={() => setIsInviteModalOpen(true)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-background-low hover:opacity-90 px-3.5 py-1.5 text-xs font-medium text-foreground-high transition-opacity"
                                    >
                                        <UserPlus className="h-3.5 w-3.5" />
                                        <span>Invite User</span>
                                    </button>
                                )}

                                {isLeader && hasOtherMembers && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setIsTransferModalOpen(true)
                                        }
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-background-low hover:opacity-90 px-3.5 py-1.5 text-xs font-medium text-foreground-high transition-opacity"
                                    >
                                        <Crown className="h-3.5 w-3.5 text-amber-500" />
                                        <span>Transfer Leadership</span>
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setIsLeaveModalOpen(true)}
                                    className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 px-3.5 py-1.5 text-xs font-medium text-red-500 transition-colors"
                                >
                                    <LogOut className="h-3.5 w-3.5" />
                                    <span>Leave Band</span>
                                </button>
                            </div>
                        </>
                    )}
                </section>

                {/* Lineup Section */}
                <section className="flex flex-col gap-4 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                    <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-foreground-high">
                            Lineup
                        </h2>
                        <span className="rounded-full bg-background-low px-2.5 py-0.5 text-xs font-medium text-foreground-medium">
                            {band.memberCount}{' '}
                            {band.memberCount === 1 ? 'musician' : 'musicians'}
                        </span>
                    </div>

                    {band.members.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {band.members.map((member) => {
                                const isSelf = member.userId === currentUserId
                                return (
                                    <div
                                        key={member.userId}
                                        className="flex flex-col gap-3 rounded-xl border border-background-low bg-background-high/60 p-4"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-sm font-semibold text-purple-700 dark:text-purple-300">
                                                {member.displayName
                                                    .slice(0, 1)
                                                    .toUpperCase()}
                                                {member.role === 'Leader' && (
                                                    <div className="absolute -top-1.5 -right-1">
                                                        <Crown className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex flex-col min-w-0">
                                                <div className="flex items-center gap-1.5 min-w-0">
                                                    <Link
                                                        to="/users/$userId"
                                                        params={{
                                                            userId: member.userId,
                                                        }}
                                                        className="truncate text-sm font-semibold text-foreground-high hover:underline"
                                                    >
                                                        {member.displayName}
                                                    </Link>
                                                    {isSelf && (
                                                        <span className="shrink-0 text-xs text-foreground-low">
                                                            (You)
                                                        </span>
                                                    )}
                                                </div>
                                                <span className="text-xs text-foreground-low">
                                                    {member.role}
                                                </span>
                                            </div>
                                        </div>

                                        {member.instruments.length > 0 ? (
                                            <ul className="flex flex-wrap gap-1.5">
                                                {member.instruments.map(
                                                    (instrument) => (
                                                        <li
                                                            key={instrument.id}
                                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                                instrument.isMain
                                                                    ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                                                                    : 'bg-background-low text-foreground-medium'
                                                            }`}
                                                        >
                                                            {instrument.isMain && (
                                                                <Star className="h-3 w-3 fill-purple-500 text-purple-500" />
                                                            )}
                                                            <span>
                                                                {instrument.name}
                                                            </span>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        ) : (
                                            <p className="text-xs text-foreground-low">
                                                No instruments listed.
                                            </p>
                                        )}
                                    </div>
                                )
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-foreground-low">
                            No members in this band yet.
                        </p>
                    )}
                </section>

                {/* Band Instrumentation Summary */}
                {bandInstruments.length > 0 && (
                    <section className="flex flex-col gap-3 rounded-2xl border border-background-low bg-background-medium p-6 text-foreground-high">
                        <div className="flex items-center gap-2">
                            <Music className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            <h2 className="text-base font-semibold text-foreground-high">
                                Instrumentation
                            </h2>
                        </div>
                        <ul className="flex flex-wrap gap-2">
                            {bandInstruments.map((instrument) => (
                                <li
                                    key={instrument.id}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 px-3.5 py-1 text-xs font-medium text-purple-700 dark:text-purple-300"
                                >
                                    <span>{instrument.name}</span>
                                    {instrument.count > 1 && (
                                        <span className="opacity-75">
                                            ×{instrument.count}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {/* Band Posts */}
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
                                No posts from this band yet.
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
