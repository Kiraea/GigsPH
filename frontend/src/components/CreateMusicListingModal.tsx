import { Modal } from '#/components/Modal.tsx'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
} from '#/queries/OnboardingQueries.ts'
import { useQuery } from '@tanstack/react-query'
import type {
    MusicListingSlotDto,
    MusicListingSlotRequest,
} from '#/queries/musicListingQueries.ts'
import { useState } from 'react'

function CreateMusicListingModal() {
    const getGenresQuery = useQuery(getGenresOptionsQuery)
    const getInstrumentsQuery = useQuery(getInstrumentOptionsQuery)

    const genres = getGenresQuery.data ?? []
    const instruments = getInstrumentsQuery.data ?? []

    const [slots, setSlots] = useState<MusicListingSlotRequest[]>([])
    const addSlot = () => {
        setSlots((prev) => [...prev, { instrumentId: '', note: '' }])
    }
    const removeSlot = () => {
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
                    : { ...slot, instrument: instrument, note: note }
            }),
        )
    }

    const createMusicListingHandler = () => {}
    return (
        <Modal>
            <form className="flex flex-col">
                <label>Title</label>
                <input type="text>" />

                <label>Description</label>
                <textarea className=" rounded-2xl"></textarea>

                <label>Genre</label>
                <select>
                    {genres.map((genre) => (
                        <option key={genre.id} value={genre.id}>
                            {genre.name}
                        </option>
                    ))}
                </select>

                <label>StartsAt</label>
                <input type="date" />

                <label>EndsAt</label>
                <input type="date" />

                <label>ExpiresAt</label>
                <input type="date" />

                <button onClick={addSlot}>+</button>
                <button onClick={removeSlot}>-</button>

                {slots.map((slot, slotIndex) => (
                    <>
                        <label>Requirements for this slot</label>
                        <input
                            type="text"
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
                        >
                            <option value="">Select an instrument</option>
                            {instruments.map((instrument, index) => (
                                <option
                                    key={instrument.id}
                                    value={slot.instrumentId}
                                >
                                    {instrument.name}
                                </option>
                            ))}
                        </select>
                    </>
                ))}

                <button type="submit">Submit</button>
            </form>
        </Modal>
    )
}
