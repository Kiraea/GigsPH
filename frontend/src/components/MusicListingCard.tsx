import type { MusicListingDto } from '#/queries/musicListingQueries.ts'

function MusicListingCard(musicListing: MusicListingDto) {
    return (
        <div className="flex">
            <div className="flex-1 min-w-0 flex-col flex">
                <div className="flex">
                    <div className="flex">
                        <p>{musicListing.startsAt}</p>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex justify-between">
                            <h2 className="min-w-0">{musicListing.title}</h2>
                            <h2 className="shrink-0">
                                {musicListing.genre?.name}
                            </h2>
                        </div>
                        <h2>
                            {musicListing.city}: {musicListing.startsAt}
                        </h2>
                        <h2>{musicListing.description}</h2>
                    </div>
                </div>
                <div className="flex justify-end">
                    <button>{musicListing.expiresAt}</button>
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                    <p>Slots</p>
                    <p>2 OF 3 OPEN</p>
                </div>
                {musicListing.slots.map((slot, index) => (
                    <div key={slot.id} className="flex justify-between">
                        <div className="flex-col min-w-0 flex">
                            <h1>{slot.instrument.name}</h1>
                            <h1>{slot.note}</h1>
                        </div>
                        <button className="shrink-0">Apply</button>
                    </div>
                ))}
            </div>
        </div>
    )
}
