import { useState, type SubmitEvent } from 'react'
import { X } from 'lucide-react'
import { useCreateBand } from '#/queries/bandQueries.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { Modal } from '#/components/Modal.tsx'

type CreateBandModalProps = {
    onClose: () => void
}

export function CreateBandModal(props: CreateBandModalProps) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const createBand = useCreateBand()

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!name.trim()) {
            return
        }
        createBand.mutate(
            { name: name.trim(), description: description.trim() || null },
            {
                onSuccess: () => {
                    props.onClose()
                },
            },
        )
    }

    return (
        <Modal onClose={props.onClose} closeDisabled={createBand.isPending}>
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Create Band</h2>
                <button
                    type="button"
                    onClick={props.onClose}
                    disabled={createBand.isPending}
                    aria-label="Close"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                    <label htmlFor="band-name">Name</label>
                    <input
                        id="band-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="px-3 py-2"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="band-description">Description</label>
                    <textarea
                        id="band-description"
                        value={description}
                        className="rounded-md border border-foreground-high px-3 py-2"
                        onChange={(e) => setDescription(e.target.value)}
                    ></textarea>
                </div>

                {createBand.isError && (
                    <div className="text-sm text-red-500">
                        {getApiErrorMessage(createBand.error)}
                    </div>
                )}

                <div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={props.onClose}
                        disabled={createBand.isPending}
                        className="bg-background-medium px-4 py-2 rounded-xl text-foreground-low"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={createBand.isPending || !name.trim()}
                        className="bg-purple-400 px-4 py-2 rounded-xl text-foreground-high disabled:opacity-50"
                    >
                        {createBand.isPending ? 'Creating...' : 'Create Band'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
