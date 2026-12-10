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
    const [note, setNote] = useState('')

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

    return (
        <Modal
            onClose={props.onClose}
            closeDisabled={applyToMusicListingSlot.isPending}
        >
            <div className="flex flex-col gap-1">
                <h2 className="text-lg font-semibold text-foreground-high">
                    Apply to Slot
                </h2>
                <p className="text-sm text-foreground-low">
                    Add an optional note for the organizer.
                </p>
            </div>

            <form
                onSubmit={handleApplyToMusicListingSlot}
                className="flex flex-col gap-4"
            >
                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="apply-slot-note"
                        className="text-sm font-medium text-foreground-medium"
                    >
                        Note (optional)
                    </label>
                    <input
                        id="apply-slot-note"
                        type="text"
                        placeholder="Experience, gear, availability..."
                        className="w-full px-3 py-2 text-sm"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        disabled={applyToMusicListingSlot.isPending}
                    />
                </div>

                {applyToMusicListingSlot.isError && (
                    <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-500">
                        {getApiErrorMessage(applyToMusicListingSlot.error)}
                    </div>
                )}

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={props.onClose}
                        disabled={applyToMusicListingSlot.isPending}
                        className="rounded-lg border border-foreground-low bg-background-high px-4 py-2 text-sm font-medium text-foreground-high hover:bg-background-medium disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        disabled={applyToMusicListingSlot.isPending}
                        type="submit"
                        className="rounded-lg bg-foreground-high px-4 py-2 text-sm font-medium text-background-high hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {applyToMusicListingSlot.isPending
                            ? 'Applying...'
                            : 'Apply'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
