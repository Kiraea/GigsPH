import { Modal } from '#/components/Modal.tsx'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
} from '#/queries/OnboardingQueries.ts'
import { useQuery } from '@tanstack/react-query'
import { useCreateMusicListing } from '#/queries/musicListingQueries.ts'
import { type FormEvent, useState } from 'react'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type SlotFormItem = {
    instrumentId: string
    note: string
}

type CreateMusicListingModalProps = {
    onClose: () => void
}

const fieldClass =
    'w-full rounded-md border border-foreground-low bg-background-high px-3 py-2 text-sm text-foreground-high'

export function CreateMusicListingModal(props: CreateMusicListingModalProps) {
    const getGenresQuery = useQuery(getGenresOptionsQuery)
    const getInstrumentsQuery = useQuery(getInstrumentOptionsQuery)
    const createMusicListing = useCreateMusicListing()

    const genres = getGenresQuery.data ?? []
    const instruments = getInstrumentsQuery.data ?? []

    const [slots, setSlots] = useState<SlotFormItem[]>([
        { instrumentId: '', note: '' },
    ])

    const addSlot = () => {
        if (slots.length >= 5) {
            return
        }
        setSlots((prev) => [...prev, { instrumentId: '', note: '' }])
    }

    const removeSlot = () => {
        if (slots.length <= 1) {
            return
        }
        setSlots((prev) => prev.slice(0, -1))
    }

    const handleOnChangeSlot = (
        index: number,
        instrument: string,
        note: string,
    ) => {
        setSlots((prev) =>
            prev.map((slot, index2) => {
                return index2 !== index
                    ? slot
                    : { ...slot, instrumentId: instrument, note: note }
            }),
        )
    }

    const [startsAt, setStartsAt] = useState('')
    const [endsAt, setEndsAt] = useState('')
    const [expiresAt, setExpiresAt] = useState('')
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [city, setCity] = useState('')
    const [selectedGenreId, setSelectedGenreId] = useState('')

    const createMusicListingHandler = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!startsAt || !endsAt || !expiresAt) {
            return
        }
        createMusicListing.mutate(
            {
                city: city.trim(),
                description: description.trim(),
                endsAt: new Date(endsAt).toISOString(),
                expiresAt: new Date(expiresAt).toISOString(),
                title: title.trim(),
                startsAt: new Date(startsAt).toISOString(),
                genreId: selectedGenreId || null,
                musicListingSlotDto: slots.map((slot) => ({
                    instrumentId: slot.instrumentId,
                    note: slot.note.trim() || null,
                })),
            },
            { onSuccess: () => props.onClose() },
        )
    }

    return (
        <Modal
            onClose={props.onClose}
            closeDisabled={createMusicListing.isPending}
            className="max-w-lg max-h-[85vh] overflow-y-auto bg-background-high"
        >
            <h2 className="text-lg font-semibold text-foreground-high">
                Create Music Listing
            </h2>

            <form
                className="flex flex-col gap-3"
                onSubmit={createMusicListingHandler}
            >
                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="listing-title"
                        className="text-sm font-medium text-foreground-medium"
                    >
                        Title
                    </label>
                    <input
                        id="listing-title"
                        type="text"
                        placeholder="Weekend Jazz Jam"
                        className={fieldClass}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="listing-description"
                        className="text-sm font-medium text-foreground-medium"
                    >
                        Description
                    </label>
                    <textarea
                        id="listing-description"
                        rows={3}
                        placeholder="Details about the gig or jam..."
                        className={fieldClass}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="listing-city"
                            className="text-sm font-medium text-foreground-medium"
                        >
                            City
                        </label>
                        <input
                            id="listing-city"
                            type="text"
                            placeholder="City"
                            className={fieldClass}
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="listing-genre"
                            className="text-sm font-medium text-foreground-medium"
                        >
                            Genre
                        </label>
                        <select
                            id="listing-genre"
                            className={fieldClass}
                            value={selectedGenreId}
                            onChange={(e) => setSelectedGenreId(e.target.value)}
                            disabled={
                                createMusicListing.isPending ||
                                getGenresQuery.isPending
                            }
                        >
                            <option value="">
                                {getGenresQuery.isPending
                                    ? 'Loading Genres...'
                                    : 'No Genre (optional)'}
                            </option>
                            {genres.map((genre) => (
                                <option key={genre.id} value={genre.id}>
                                    {genre.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="listing-starts-at"
                            className="text-sm font-medium text-foreground-medium"
                        >
                            Starts At
                        </label>
                        <input
                            id="listing-starts-at"
                            type="datetime-local"
                            className={fieldClass}
                            value={startsAt}
                            onChange={(e) => setStartsAt(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-1">
                        <label
                            htmlFor="listing-ends-at"
                            className="text-sm font-medium text-foreground-medium"
                        >
                            Ends At
                        </label>
                        <input
                            id="listing-ends-at"
                            type="datetime-local"
                            className={fieldClass}
                            value={endsAt}
                            onChange={(e) => setEndsAt(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="listing-expires-at"
                        className="text-sm font-medium text-foreground-medium"
                    >
                        Application Deadline
                    </label>
                    <input
                        id="listing-expires-at"
                        type="datetime-local"
                        className={fieldClass}
                        value={expiresAt}
                        onChange={(e) => setExpiresAt(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-2 pt-1">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-foreground-medium">
                            Instrument Slots ({slots.length}/5)
                        </span>
                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={removeSlot}
                                disabled={
                                    createMusicListing.isPending ||
                                    slots.length <= 1
                                }
                                className="rounded-md border border-foreground-low px-2.5 py-1 text-sm font-medium hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                -
                            </button>
                            <button
                                type="button"
                                onClick={addSlot}
                                disabled={
                                    createMusicListing.isPending ||
                                    slots.length >= 5
                                }
                                className="rounded-md border border-foreground-low px-2.5 py-1 text-sm font-medium hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                +
                            </button>
                        </div>
                    </div>

                    {slots.map((slot, slotIndex) => (
                        <div
                            key={slotIndex}
                            className="flex flex-col gap-2 rounded-xl bg-background-medium p-3"
                        >
                            <div className="flex flex-col gap-1">
                                <label
                                    htmlFor={`slot-instrument-${slotIndex}`}
                                    className="text-xs font-medium text-foreground-low"
                                >
                                    Slot {slotIndex + 1} Instrument
                                </label>
                                <select
                                    id={`slot-instrument-${slotIndex}`}
                                    className={fieldClass}
                                    value={slot.instrumentId}
                                    onChange={(e) =>
                                        handleOnChangeSlot(
                                            slotIndex,
                                            e.target.value,
                                            slot.note,
                                        )
                                    }
                                    disabled={
                                        createMusicListing.isPending ||
                                        getInstrumentsQuery.isPending
                                    }
                                >
                                    <option value="">
                                        {getInstrumentsQuery.isPending
                                            ? 'Loading Instruments...'
                                            : 'Select an instrument'}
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

                            <div className="flex flex-col gap-1">
                                <label
                                    htmlFor={`slot-note-${slotIndex}`}
                                    className="text-xs font-medium text-foreground-low"
                                >
                                    Slot {slotIndex + 1} Requirements (optional)
                                </label>
                                <input
                                    id={`slot-note-${slotIndex}`}
                                    type="text"
                                    placeholder="e.g. Bring own amp"
                                    className={fieldClass}
                                    value={slot.note}
                                    onChange={(e) =>
                                        handleOnChangeSlot(
                                            slotIndex,
                                            slot.instrumentId,
                                            e.target.value,
                                        )
                                    }
                                />
                            </div>
                        </div>
                    ))}
                </div>

                {createMusicListing.isError && (
                    <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                        {getApiErrorMessage(createMusicListing.error)}
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={props.onClose}
                        disabled={createMusicListing.isPending}
                        className="rounded-lg border border-foreground-low bg-background-high px-4 py-2 text-sm font-medium text-foreground-high hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={createMusicListing.isPending}
                        className="rounded-lg bg-foreground-high px-4 py-2 text-sm font-medium text-background-high hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {createMusicListing.isPending
                            ? 'Creating...'
                            : 'Create'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
