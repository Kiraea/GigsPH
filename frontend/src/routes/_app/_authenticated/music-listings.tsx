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

export const Route = createFileRoute('/_app/_authenticated/music-listings')({
    component: RouteComponent,
})

function RouteComponent() {
    const [toggleListingTab, setToggleListingTab] = useState(false)

    const [status, setStatus] = useState<MusicListingApplicationStatus | null>(
        null,
    )

    const musicListingsQuery = useQuery(getMusicListingsQuery())

    const myApplicationsQuery = useQuery(
        getMyMusicListingApplicationsQuery(status ?? undefined),
    )

    const myApplications = myApplicationsQuery.data ?? []
    const musicListings = musicListingsQuery.data ?? []

    const arrStatus: MusicListingApplicationStatus[] = [
        'Pending',
        'Withdrawn',
        'Accepted',
    ]

    return (
        <div className="flex flex-col">
            <div className="flex">
                <div className="flex-col">
                    <h1>MusicListings</h1>
                    <h2>Find Gigs and Jam</h2>
                </div>
                <button>+ Create Listing</button>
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
                            <input type="text"></input>
                        </div>
                        <div className="flex flex-col">
                            <label>Genre</label>
                            <select>
                                <option>A</option>
                                <option>B</option>
                                <option>C</option>
                            </select>
                        </div>
                        <div className="flex flex-col">
                            <label>Instrument</label>
                            <select>
                                <option>A</option>
                                <option>B</option>
                                <option>C</option>
                            </select>
                        </div>
                        <div className="flex flex-col">
                            <label>Starts After</label>
                            <input type="text"></input>
                        </div>
                        <button>Reset</button>
                    </div>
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
