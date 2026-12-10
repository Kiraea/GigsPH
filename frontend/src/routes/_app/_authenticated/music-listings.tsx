import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, RotateCcw, Search } from 'lucide-react'
import {
    getMusicListingsQuery,
    getMyMusicListingApplicationsQuery,
    getMyMusicListingsQuery,
    type MusicListingApplicationStatus,
} from '#/queries/musicListingQueries.ts'
import { CreateMusicListingModal } from '#/components/CreateMusicListingModal.tsx'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
} from '#/queries/OnboardingQueries.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { MusicListingCard } from '#/components/MusicListingCard.tsx'
import { ApplyToSlotModal } from '#/components/ApplyToSlotModal.tsx'
import { MusicListingApplicationCard } from '#/components/MusicListingApplicationsCard.tsx'
import { MusicListingApplicantsModal } from '#/components/MusicListingApplicantsModal.tsx'
import { MyMusicListingCard } from '#/components/MyMusicListingCard.tsx'

export const Route = createFileRoute('/_app/_authenticated/music-listings')({
    component: RouteComponent,
})

const filterInputClass =
    'h-10 w-full min-w-0 rounded-lg border border-background-low bg-background-high px-3 text-sm text-foreground-high placeholder:text-foreground-low focus:border-purple-500 focus:outline-none'

function RouteComponent() {
    const [activeTab, setActiveTab] = useState<'browse' | 'mine'>('browse')
    const [status, setStatus] = useState<MusicListingApplicationStatus | null>(
        null,
    )

    const [genreIdFilter, setGenreIdFilter] = useState('')
    const [cityFilter, setCityFilter] = useState('')
    const [instrumentIdFilter, setInstrumentIdFilter] = useState('')
    const [startsAfterFilter, setStartsAfterFilter] = useState('')

    const musicListingsQuery = useQuery(
        getMusicListingsQuery({
            genreId: genreIdFilter || undefined,
            city: cityFilter.trim() || undefined,
            instrumentId: instrumentIdFilter || undefined,
            startsAfter: startsAfterFilter
                ? new Date(startsAfterFilter).toISOString()
                : undefined,
        }),
    )

    const myListingsQuery = useQuery(getMyMusicListingsQuery())
    const myApplicationsQuery = useQuery(
        getMyMusicListingApplicationsQuery(status ?? undefined),
    )
    const allMyApplicationsQuery = useQuery(
        getMyMusicListingApplicationsQuery(),
    )

    const myApplications = myApplicationsQuery.data?.applications ?? []
    const allMyApplications = allMyApplicationsQuery.data?.applications ?? []

    const myApplicationsBySlotId: Record<
        string,
        MusicListingApplicationStatus
    > = {}

    for (const application of allMyApplications) {
        if (
            application.status === 'Pending' ||
            application.status === 'Accepted'
        ) {
            myApplicationsBySlotId[application.slotId] = application.status
        }
    }

    const musicListings = musicListingsQuery.data?.listings ?? []
    const myListings = myListingsQuery.data?.listings ?? []

    const hasActiveFilters = Boolean(
        cityFilter || genreIdFilter || instrumentIdFilter || startsAfterFilter,
    )

    const resetFilters = () => {
        setCityFilter('')
        setGenreIdFilter('')
        setInstrumentIdFilter('')
        setStartsAfterFilter('')
    }

    const getGenresQuery = useQuery(getGenresOptionsQuery)
    const getInstrumentsQuery = useQuery(getInstrumentOptionsQuery)

    const genres = getGenresQuery.data ?? []
    const instruments = getInstrumentsQuery.data ?? []

    const [isMusicListingOpen, setIsMusicListingOpen] = useState(false)
    const [selectedSlot, setSelectedSlot] = useState<{
        musicListingId: string
        slotId: string
    } | null>(null)
    const [selectedListingForApplicants, setSelectedListingForApplicants] =
        useState<{
            id: string
            title: string
            slotId: string
            canAccept: boolean
        } | null>(null)

    const arrStatus: MusicListingApplicationStatus[] = [
        'Pending',
        'Accepted',
        'Withdrawn',
    ]

    return (
        <div className="flex min-h-screen flex-col bg-background-medium">
            {isMusicListingOpen && (
                <CreateMusicListingModal
                    onClose={() => setIsMusicListingOpen(false)}
                />
            )}

            {selectedSlot && (
                <ApplyToSlotModal
                    onClose={() => setSelectedSlot(null)}
                    musicListingId={selectedSlot.musicListingId}
                    slotId={selectedSlot.slotId}
                />
            )}

            {selectedListingForApplicants && (
                <MusicListingApplicantsModal
                    musicListingId={selectedListingForApplicants.id}
                    listingTitle={selectedListingForApplicants.title}
                    slotId={selectedListingForApplicants.slotId}
                    canAccept={selectedListingForApplicants.canAccept}
                    onClose={() => setSelectedListingForApplicants(null)}
                />
            )}

            <header className="border-b border-background-low bg-background-high px-6 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground-high">
                            Music Listings
                        </h1>
                        <p className="mt-0.5 text-sm text-foreground-low">
                            Find gigs, jam sessions, and manage your openings
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsMusicListingOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-purple-700"
                    >
                        <Plus className="h-4 w-4" />
                        Create Listing
                    </button>
                </div>

                <div className="mt-5 flex gap-6">
                    <button
                        type="button"
                        onClick={() => setActiveTab('browse')}
                        className={`border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                            activeTab === 'browse'
                                ? 'border-foreground-high text-foreground-high'
                                : 'border-transparent text-foreground-low hover:text-foreground-high'
                        }`}
                    >
                        Browse Listings
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab('mine')}
                        className={`border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                            activeTab === 'mine'
                                ? 'border-foreground-high text-foreground-high'
                                : 'border-transparent text-foreground-low hover:text-foreground-high'
                        }`}
                    >
                        My Listings ({myListings.length})
                    </button>
                </div>
            </header>

            <div className="flex flex-1">
                <main className="flex min-w-0 flex-1 flex-col gap-5 p-6">
                    {activeTab === 'browse' ? (
                        <>
                            <div className="grid grid-cols-1 gap-2.5 rounded-2xl bg-background-low/60 p-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                                <div className="relative">
                                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-foreground-low" />
                                    <input
                                        type="text"
                                        placeholder="City"
                                        value={cityFilter}
                                        onChange={(e) =>
                                            setCityFilter(e.target.value)
                                        }
                                        className={`${filterInputClass} pl-9`}
                                    />
                                </div>

                                <select
                                    value={genreIdFilter}
                                    onChange={(e) =>
                                        setGenreIdFilter(e.target.value)
                                    }
                                    className={filterInputClass}
                                >
                                    <option value="">
                                        {getGenresQuery.isPending
                                            ? 'Loading Genres...'
                                            : 'All Genres'}
                                    </option>
                                    {genres.map((genre) => (
                                        <option key={genre.id} value={genre.id}>
                                            {genre.name}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={instrumentIdFilter}
                                    onChange={(e) =>
                                        setInstrumentIdFilter(e.target.value)
                                    }
                                    className={filterInputClass}
                                >
                                    <option value="">
                                        {getInstrumentsQuery.isPending
                                            ? 'Loading Instruments...'
                                            : 'All Instruments'}
                                    </option>
                                    {instruments.map((instrument) => (
                                        <option
                                            key={instrument.id}
                                            value={instrument.id}
                                        >
                                            {instrument.name}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="datetime-local"
                                    aria-label="Starts after"
                                    value={startsAfterFilter}
                                    onChange={(e) =>
                                        setStartsAfterFilter(e.target.value)
                                    }
                                    className={filterInputClass}
                                />

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    disabled={!hasActiveFilters}
                                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-background-low bg-background-high px-3 text-sm font-medium text-foreground-medium hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <RotateCcw className="h-3.5 w-3.5" />
                                    Reset
                                </button>
                            </div>

                            {musicListingsQuery.isPending && (
                                <div className="rounded-2xl border border-background-low bg-background-high p-8 text-center text-sm text-foreground-low">
                                    Loading music listings...
                                </div>
                            )}

                            {musicListingsQuery.isError && (
                                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-500">
                                    {getApiErrorMessage(
                                        musicListingsQuery.error,
                                    )}
                                </div>
                            )}

                            {!musicListingsQuery.isError &&
                                !musicListingsQuery.isPending &&
                                musicListings.length === 0 && (
                                    <div className="rounded-2xl border border-dashed border-background-low bg-background-high p-10 text-center">
                                        <p className="text-sm font-medium text-foreground-high">
                                            No music listings found
                                        </p>
                                        <p className="mt-1 text-xs text-foreground-low">
                                            Try adjusting your filters or create
                                            the first opening.
                                        </p>
                                    </div>
                                )}

                            <div className="flex flex-col gap-4">
                                {musicListings.map((listing) => (
                                    <MusicListingCard
                                        key={listing.id}
                                        listing={listing}
                                        myApplicationSlotById={
                                            myApplicationsBySlotId
                                        }
                                        onApply={(musicListingId, slotId) =>
                                            setSelectedSlot({
                                                musicListingId,
                                                slotId,
                                            })
                                        }
                                    />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {myListingsQuery.isPending && (
                                <div className="rounded-2xl border border-background-low bg-background-high p-8 text-center text-sm text-foreground-low">
                                    Loading your listings...
                                </div>
                            )}

                            {myListingsQuery.isError && (
                                <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-500">
                                    {getApiErrorMessage(myListingsQuery.error)}
                                </div>
                            )}

                            {!myListingsQuery.isPending &&
                                !myListingsQuery.isError &&
                                myListings.length === 0 && (
                                    <div className="rounded-2xl border border-dashed border-background-low bg-background-high p-10 text-center">
                                        <p className="text-sm font-medium text-foreground-high">
                                            You haven&apos;t created any
                                            listings yet
                                        </p>
                                        <p className="mt-1 text-xs text-foreground-low">
                                            Click &ldquo;Create Listing&rdquo;
                                            to post a gig or jam session.
                                        </p>
                                    </div>
                                )}

                            {myListings.map((listing) => (
                                <MyMusicListingCard
                                    key={listing.id}
                                    listing={listing}
                                    onViewApplicants={(
                                        musicListingId,
                                        listingTitle,
                                        slotId,
                                        canAccept,
                                    ) =>
                                        setSelectedListingForApplicants({
                                            id: musicListingId,
                                            title: listingTitle,
                                            slotId,
                                            canAccept,
                                        })
                                    }
                                />
                            ))}
                        </div>
                    )}
                </main>

                <aside className="sticky top-0 flex h-dvh w-80 shrink-0 flex-col gap-4 overflow-y-auto border-l border-background-low bg-background-medium p-5">
                    <div className="flex items-center justify-between">
                        <h2 className="text-base font-bold text-foreground-high">
                            My Applications
                        </h2>
                        <span className="text-xs font-medium text-foreground-low">
                            {myApplications.length} total
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            onClick={() => setStatus(null)}
                            className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                status === null
                                    ? 'border-foreground-high bg-background-low text-foreground-high'
                                    : 'border-background-low bg-background-high text-foreground-medium hover:bg-background-low/60'
                            }`}
                        >
                            All
                        </button>
                        {arrStatus.map((item) => (
                            <button
                                type="button"
                                key={item}
                                onClick={() => setStatus(item)}
                                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                                    status === item
                                        ? 'border-foreground-high bg-background-low text-foreground-high'
                                        : 'border-background-low bg-background-high text-foreground-medium hover:bg-background-low/60'
                                }`}
                            >
                                {item}
                            </button>
                        ))}
                    </div>

                    {myApplicationsQuery.isPending && (
                        <div className="rounded-xl border border-background-low bg-background-high p-4 text-center text-xs text-foreground-low">
                            Loading applications...
                        </div>
                    )}

                    {myApplicationsQuery.isError && (
                        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-500">
                            {getApiErrorMessage(myApplicationsQuery.error)}
                        </div>
                    )}

                    {!myApplicationsQuery.isPending &&
                        !myApplicationsQuery.isError &&
                        myApplications.length === 0 && (
                            <div className="rounded-xl border border-dashed border-background-low bg-background-high p-6 text-center text-xs text-foreground-low">
                                No applications found.
                            </div>
                        )}

                    <div className="flex flex-col gap-3">
                        {myApplications.map((application) => (
                            <MusicListingApplicationCard
                                key={application.applicationId}
                                application={application}
                            />
                        ))}
                    </div>
                </aside>
            </div>
        </div>
    )
}
