import { createFileRoute, Link } from '@tanstack/react-router'
import { useContext, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Calendar, Search, Star, Users, X } from 'lucide-react'
import { AuthContext } from '#/contexts/authContext.tsx'
import {
    getUsersQuery,
    type PublicUserDto,
} from '#/queries/userQueries.tsx'
import {
    getPublicBandsQuery,
    type PublicBand,
} from '#/queries/bandQueries.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

export const Route = createFileRoute('/_app/_authenticated/discover')({
    component: DiscoverPage,
})

type DiscoverTab = 'musicians' | 'bands'

const PAGE_SIZE = 12

function formatBandDate(iso: string) {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return iso

    return date.toLocaleDateString(undefined, {
        month: 'short',
        year: 'numeric',
    })
}

function DiscoverPage() {
    const auth = useContext(AuthContext)
    const currentUserId = auth?.user?.id ?? null

    const [activeTab, setActiveTab] = useState<DiscoverTab>('musicians')
    const [searchInput, setSearchInput] = useState('')
    const [debouncedSearch, setDebouncedSearch] = useState('')
    const [page, setPage] = useState(1)

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(searchInput.trim())
            setPage(1)
        }, 250)

        return () => window.clearTimeout(timer)
    }, [searchInput])

    const handleTabChange = (tab: DiscoverTab) => {
        setActiveTab(tab)
        setPage(1)
    }

    const usersQuery = useQuery({
        ...getUsersQuery(debouncedSearch, page, PAGE_SIZE),
        enabled: activeTab === 'musicians',
    })

    const bandsQuery = useQuery({
        ...getPublicBandsQuery(debouncedSearch, page, PAGE_SIZE),
        enabled: activeTab === 'bands',
    })

    const activeQuery = activeTab === 'musicians' ? usersQuery : bandsQuery
    const totalCount = activeQuery.data?.totalCount ?? 0
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
    const hasMore = activeQuery.data?.hasMore ?? false

    return (
        <div className="min-h-screen bg-background-high">
            {/* Header + Tabs */}
            <header className="border-b border-background-low bg-background-medium px-6 pt-6">
                <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
                    <div className="flex flex-col gap-0.5">
                        <h1 className="text-2xl font-bold text-foreground-high">
                            Discover
                        </h1>
                        <p className="text-sm text-foreground-low">
                            Browse musicians and bands across SessionPH
                        </p>
                    </div>

                    <div className="flex items-center gap-6">
                        <button
                            type="button"
                            onClick={() => handleTabChange('musicians')}
                            className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                                activeTab === 'musicians'
                                    ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                                    : 'border-transparent text-foreground-low hover:text-foreground-high'
                            }`}
                        >
                            Musicians
                            {activeTab === 'musicians' &&
                                usersQuery.data !== undefined && (
                                    <span className="ml-1.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-xs">
                                        {usersQuery.data.totalCount}
                                    </span>
                                )}
                        </button>

                        <button
                            type="button"
                            onClick={() => handleTabChange('bands')}
                            className={`border-b-2 pb-3 text-sm font-medium transition-colors ${
                                activeTab === 'bands'
                                    ? 'border-purple-600 text-purple-600 dark:text-purple-400'
                                    : 'border-transparent text-foreground-low hover:text-foreground-high'
                            }`}
                        >
                            Bands
                            {activeTab === 'bands' &&
                                bandsQuery.data !== undefined && (
                                    <span className="ml-1.5 rounded-full bg-purple-500/15 px-2 py-0.5 text-xs">
                                        {bandsQuery.data.totalCount}
                                    </span>
                                )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 p-6">
                {/* Search Bar */}
                <div className="relative flex items-center">
                    <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-foreground-low" />
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder={
                            activeTab === 'musicians'
                                ? 'Search musicians by display name...'
                                : 'Search bands by name...'
                        }
                        className="w-full rounded-xl bg-background-medium py-2.5 pl-10 pr-10 text-sm text-foreground-high placeholder:text-foreground-low"
                    />
                    {searchInput && (
                        <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => {
                                setSearchInput('')
                                setDebouncedSearch('')
                                setPage(1)
                            }}
                            className="absolute right-3 rounded-lg p-1 text-foreground-low hover:text-foreground-high"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>

                {/* Loading & Error */}
                {activeQuery.isPending && (
                    <div className="rounded-2xl border border-background-low bg-background-medium p-6 text-sm text-foreground-low">
                        Loading {activeTab}...
                    </div>
                )}

                {activeQuery.isError && (
                    <div className="rounded-2xl border border-background-low bg-background-medium p-6 text-sm text-red-500">
                        {getApiErrorMessage(activeQuery.error)}
                    </div>
                )}

                {/* Musicians Grid */}
                {activeTab === 'musicians' &&
                    !usersQuery.isPending &&
                    !usersQuery.isError &&
                    (usersQuery.data.users.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {usersQuery.data.users.map((user) => (
                                <MusicianCard
                                    key={user.id}
                                    user={user}
                                    isSelf={user.id === currentUserId}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-background-low bg-background-medium p-8 text-center text-sm text-foreground-low">
                            {debouncedSearch
                                ? `No musicians found matching "${debouncedSearch}".`
                                : 'No musicians found yet.'}
                        </div>
                    ))}

                {/* Bands Grid */}
                {activeTab === 'bands' &&
                    !bandsQuery.isPending &&
                    !bandsQuery.isError &&
                    (bandsQuery.data.bands.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {bandsQuery.data.bands.map((band) => (
                                <PublicBandCard key={band.id} band={band} />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-background-low bg-background-medium p-8 text-center text-sm text-foreground-low">
                            {debouncedSearch
                                ? `No bands found matching "${debouncedSearch}".`
                                : 'No bands found yet.'}
                        </div>
                    ))}

                {/* Pagination */}
                {!activeQuery.isPending &&
                    !activeQuery.isError &&
                    totalCount > PAGE_SIZE && (
                        <div className="flex items-center justify-between border-t border-background-low pt-4">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() =>
                                    setPage((prev) => Math.max(1, prev - 1))
                                }
                                className="rounded-xl border border-background-low bg-background-medium px-4 py-2 text-sm font-medium text-foreground-high hover:bg-background-low disabled:opacity-40 transition-colors"
                            >
                                Previous
                            </button>

                            <span className="text-xs font-medium text-foreground-low">
                                Page {page} of {totalPages}
                            </span>

                            <button
                                type="button"
                                disabled={!hasMore}
                                onClick={() => setPage((prev) => prev + 1)}
                                className="rounded-xl border border-background-low bg-background-medium px-4 py-2 text-sm font-medium text-foreground-high hover:bg-background-low disabled:opacity-40 transition-colors"
                            >
                                Next
                            </button>
                        </div>
                    )}
            </main>
        </div>
    )
}

function MusicianCard({
    user,
    isSelf,
}: {
    user: PublicUserDto
    isSelf: boolean
}) {
    const visibleInstruments = user.instruments.slice(0, 3)
    const extraInstruments = user.instruments.length - visibleInstruments.length
    const visibleGenres = user.genres.slice(0, 3)
    const extraGenres = user.genres.length - visibleGenres.length

    return (
        <Link
            to="/users/$userId"
            params={{ userId: user.id }}
            className="flex flex-col gap-4 rounded-2xl border border-background-low bg-background-medium p-5 hover:border-purple-500/40 transition-colors"
        >
            <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-base font-bold text-purple-700 dark:text-purple-300">
                    {user.displayName.slice(0, 1).toUpperCase()}
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                    <h2 className="truncate text-base font-semibold text-foreground-high">
                        {user.displayName}
                    </h2>
                    {isSelf && (
                        <span className="shrink-0 text-xs text-foreground-low">
                            (You)
                        </span>
                    )}
                </div>
            </div>

            {user.instruments.length > 0 || user.genres.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                    {visibleInstruments.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5">
                            {visibleInstruments.map((instrument) => (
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
                                    <span>{instrument.name}</span>
                                </li>
                            ))}
                            {extraInstruments > 0 && (
                                <li className="rounded-full bg-background-low px-2.5 py-0.5 text-xs font-medium text-foreground-low">
                                    +{extraInstruments}
                                </li>
                            )}
                        </ul>
                    )}

                    {visibleGenres.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5">
                            {visibleGenres.map((genre) => (
                                <li
                                    key={genre.id}
                                    className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-xs font-medium text-purple-700 dark:text-purple-300"
                                >
                                    {genre.name}
                                </li>
                            ))}
                            {extraGenres > 0 && (
                                <li className="rounded-full bg-background-low px-2.5 py-0.5 text-xs font-medium text-foreground-low">
                                    +{extraGenres}
                                </li>
                            )}
                        </ul>
                    )}
                </div>
            ) : (
                <p className="text-xs text-foreground-low">
                    No instruments or genres listed yet.
                </p>
            )}
        </Link>
    )
}

function PublicBandCard({ band }: { band: PublicBand }) {
    return (
        <Link
            to="/bands/$bandId"
            params={{ bandId: band.id }}
            className="flex flex-col gap-3 rounded-2xl border border-background-low bg-background-medium p-5 hover:border-purple-500/40 transition-colors"
        >
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-500/15 text-base font-bold text-purple-700 dark:text-purple-300">
                        {band.name.slice(0, 1).toUpperCase()}
                    </div>
                    <h2 className="truncate text-base font-semibold text-foreground-high">
                        {band.name}
                    </h2>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-background-low px-2.5 py-0.5 text-xs font-medium text-foreground-medium">
                    <Users className="h-3.5 w-3.5 text-foreground-low" />
                    {band.memberCount}
                </span>
            </div>

            <p className="line-clamp-2 text-sm text-foreground-medium">
                {band.description || 'No description added yet.'}
            </p>

            <div className="mt-auto flex items-center justify-between border-t border-background-low pt-3 text-xs text-foreground-low">
                <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    Formed {formatBandDate(band.createdAt)}
                </span>
                <span className="font-medium text-purple-600 dark:text-purple-400">
                    View band
                </span>
            </div>
        </Link>
    )
}
