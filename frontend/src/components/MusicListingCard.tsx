import type { MusicListingDto } from '#/queries/musicListingQueries.ts'

type MusicListingCardProps = {
    listing: MusicListingDto
    onApply: (musicListingId: string, slotId: string) => void
}

export function MusicListingCard(props: MusicListingCardProps) {
    const listing = props.listing
    const openSlotCount = listing.slots.filter((slot) => !slot.isFilled).length

    return (
        <div className="flex">
            <div className="flex-1 min-w-0 flex-col flex">
                <div className="flex">
                    <div className="flex">
                        <p>{listing.startsAt}</p>
                    </div>
                    <div className="flex flex-col">
                        <div className="flex justify-between">
                            <h2 className="min-w-0">{listing.title}</h2>
                            <h2 className="shrink-0">{listing.genre?.name}</h2>
                        </div>
                        <h2>
                            {listing.city}: {listing.startsAt}
                        </h2>
                        <h2>{listing.description}</h2>
                    </div>
                </div>
                <div className="flex justify-end">
                    <button>{listing.expiresAt}</button>
                </div>
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                    <p>Slots</p>
                    <p>
                        {openSlotCount} OF {listing.slots.length} OPEN
                    </p>
                </div>
                {listing.slots.map((slot) => (
                    <div key={slot.id} className="flex justify-between">
                        <div className="flex-col min-w-0 flex">
                            <h1>{slot.instrument.name}</h1>
                            <h1>{slot.note}</h1>
                        </div>
                        <button
                            type="button"
                            className="shrink-0"
                            disabled={slot.isFilled}
                            onClick={() => props.onApply(listing.id, slot.id)}
                        >
                            {slot.isFilled ? 'Filled' : 'Apply'}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}
