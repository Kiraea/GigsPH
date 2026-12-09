import { Modal } from '#/components/Modal.tsx'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
} from '#/queries/OnboardingQueries.ts'
import { useQuery } from '@tanstack/react-query'
import {
    type MusicListingSlotDto,
    type MusicListingSlotRequest,
    useCreateMusicListing,
} from '#/queries/musicListingQueries.ts'
import { type FormEvent, useState } from 'react'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type SlotFormItem = {
    instrumentId: string
    note: string
}
type CreateMusicListingModalProps = {
    onClose: () => void
}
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
        >
            <form
                className="flex flex-col"
                onSubmit={createMusicListingHandler}
            >
                <label>Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <label>Description</label>
                <textarea
                    className=" rounded-2xl"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                ></textarea>

                <label>Genre</label>
                <select
                    value={selectedGenreId}
                    onChange={(e) => setSelectedGenreId(e.target.value)}
                    disabled={
                        createMusicListing.isPending || getGenresQuery.isPending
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

                <label>StartsAt</label>
                <input
                    type="datetime-local"
                    value={startsAt}
                    onChange={(e) => setStartsAt(e.target.value)}
                />

                <label>EndsAt</label>
                <input
                    type="datetime-local"
                    value={endsAt}
                    onChange={(e) => setEndsAt(e.target.value)}
                />

                <label>ExpiresAt</label>

                <input
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                />

                <label>City</label>
                <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                />

                <button
                    type="button"
                    onClick={addSlot}
                    disabled={createMusicListing.isPending}
                >
                    +
                </button>
                <button
                    type="button"
                    onClick={removeSlot}
                    disabled={createMusicListing.isPending}
                >
                    -
                </button>

                {slots.map((slot, slotIndex) => (
                    <div key={slotIndex}>
                        <label>Requirements for this slot</label>
                        <input
                            type="text"
                            value={slot.note}
                            onChange={(e) =>
                                handleOnChangeSlot(
                                    slotIndex,
                                    slot.instrumentId,
                                    e.target.value,
                                )
                            }
                        />
                        <select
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
                                    ? 'Loading Instruments..'
                                    : 'Select an insturment'}
                            </option>
                            {instruments.map((instrument, index) => (
                                <option
                                    key={instrument.id}
                                    value={instrument.id}
                                >
                                    {instrument.name}
                                </option>
                            ))}
                        </select>
                    </div>
                ))}

                {createMusicListing.isError && (
                    <div>{getApiErrorMessage(createMusicListing.error)}</div>
                )}

                <button type="submit" disabled={createMusicListing.isPending}>
                    {createMusicListing.isPending ? 'Creating' : 'Create'}
                </button>
            </form>
        </Modal>
    )
}
