import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
    getMusicListingApplicationsQuery,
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

export const Route = createFileRoute('/_app/_authenticated/music-listings')({
    component: RouteComponent,
})

function RouteComponent() {
    const [toggleListingTab, setToggleListingTab] = useState(false)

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

    const myApplicationsQuery = useQuery(
        getMyMusicListingApplicationsQuery(status ?? undefined),
    )

    const myApplications = myApplicationsQuery.data ?? []
    const musicListings = musicListingsQuery.data?.listings ?? []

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

    const arrStatus: MusicListingApplicationStatus[] = [
        'Pending',
        'Withdrawn',
        'Accepted',
    ]

    return (
        <div className="flex flex-col">
            <div className="flex">
                {isMusicListingOpen && (
                    <CreateMusicListingModal
                        onClose={() => setIsMusicListingOpen(false)}
                    ></CreateMusicListingModal>
                )}

                {isMusicListingOpen && (
                    <CreateMusicListingModal
                        onClose={() => setIsMusicListingOpen(false)}
                    ></CreateMusicListingModal>
                )}
                {selectedSlot && (
                    <ApplyToSlotModal
                        onClose={() => setSelectedSlot(null)}
                        musicListingId={selectedSlot.musicListingId}
                        slotId={selectedSlot.slotId}
                    ></ApplyToSlotModal>
                )}
                <div className="flex-col">
                    <h1>MusicListings</h1>
                    <h2>Find Gigs and Jam</h2>
                </div>
                <button onClick={() => setIsMusicListingOpen(true)}>
                    + Create Listing
                </button>
            </div>
            <div className="flex gap-2">
                <button className="">Browse Listings</button>
                <button className="">My Listings </button>
            </div>
            <div className="flex">
                <div className="flex flex-col">
                    <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                        <div className="flex flex-col">
                            <label>City</label>
                            <input
                                type="text"
                                value={cityFilter}
                                onChange={(e) => setCityFilter(e.target.value)}
                            ></input>
                        </div>
                        <div className="flex flex-col">
                            <label>Genre</label>
                            <select
                                value={genreIdFilter}
                                onChange={(e) =>
                                    setGenreIdFilter(e.target.value)
                                }
                            >
                                <option value="">
                                    {' '}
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
                        </div>
                        <div className="flex flex-col">
                            <label>Instrument</label>
                            <select
                                value={instrumentIdFilter}
                                onChange={(e) =>
                                    setInstrumentIdFilter(e.target.value)
                                }
                            >
                                <option value="">
                                    {' '}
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
                        </div>
                        <div className="flex flex-col">
                            <label>Starts After</label>
                            <input
                                type="datetime-local"
                                value={startsAfterFilter}
                                onChange={(e) =>
                                    setStartsAfterFilter(e.target.value)
                                }
                            ></input>
                        </div>
                        <button type="button" onClick={resetFilters}>
                            Reset
                        </button>
                    </div>

                    {musicListingsQuery.isPending && (
                        <div>Loading Music Listings...</div>
                    )}
                    {musicListingsQuery.isError && (
                        <div>
                            {getApiErrorMessage(musicListingsQuery.error)}
                        </div>
                    )}
                    {!musicListingsQuery.isError &&
                        !musicListingsQuery.isPending &&
                        musicListings.length === 0 && (
                            <div>No Music Listings</div>
                        )}
                    {musicListings.map((listing) => (
                        <MusicListingCard
                            onApply={(musicListingId, slotId) =>
                                setSelectedSlot({ musicListingId, slotId })
                            }
                            key={listing.id}
                            listing={listing}
                        />
                    ))}
                </div>
                <div className="flex flex-col">
                    <div className="flex">
                        <h2> My Applications</h2>
                        <h2> 5 total</h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {arrStatus.map((item, index) => (
                            <>
                                <button onClick={() => setStatus(null)}>
                                    All
                                </button>
                                <button
                                    onClick={() => setStatus(item)}
                                    key={index}
                                >
                                    {item}
                                </button>
                            </>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
