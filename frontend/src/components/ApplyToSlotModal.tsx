import { Modal } from './Modal.tsx'
import { useApplyToMusicListingSlot } from '#/queries/musicListingQueries.ts'
import { type FormEvent, useState } from 'react'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

type ApplyToSlotModalProps = {
    musicListingId: string
    slotId: string
    onClose: () => void
}

export function ApplyToSlotModal(props: ApplyToSlotModalProps) {
    const applyToMusicListingSlot = useApplyToMusicListingSlot()

    const handleApplyToMusicListingSlot = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        applyToMusicListingSlot.mutate(
            {
                request: { note: note.trim() || null },
                musicListingId: props.musicListingId,
                slotId: props.slotId,
            },
            {
                onSuccess: () => props.onClose(),
            },
        )
    }

    const [selectedSlot, setSelectedSlot] = useState<{
        listingId: string
        slotId: string
    } | null>(null)

    const [note, setNote] = useState('')

    return (
        <Modal
            onClose={props.onClose}
            closeDisabled={applyToMusicListingSlot.isPending}
        >
            <form onSubmit={handleApplyToMusicListingSlot}>
                <label>Note:</label>
                <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                />
                <button
                    disabled={applyToMusicListingSlot.isPending}
                    type="submit"
                >
                    {applyToMusicListingSlot.isPending
                        ? 'Applying...'
                        : 'Apply'}
                </button>
                {applyToMusicListingSlot.isError && (
                    <div className="">
                        {getApiErrorMessage(applyToMusicListingSlot.error)}
                    </div>
                )}
            </form>
        </Modal>
    )
}
