import { type ChangeEvent, type FormEvent, useState } from 'react'
import { uploadMediaFile } from '#/queries/uploadQueries.ts'
import { useCreatePost } from '#/queries/postQueries.ts'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
import { X } from 'lucide-react'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
} from '#/queries/OnboardingQueries.ts'
import { useQuery } from '@tanstack/react-query'
import { getMyBandsQuery } from '#/queries/bandQueries.tsx'
import { Modal } from '#/components/Modal.tsx'

type CreatePostModalProps = {
    onClose: () => void
    initialBandId?: string
}

export function CreatePostmodal({
    onClose,
    initialBandId,
}: CreatePostModalProps) {
    const genresQuery = useQuery(getGenresOptionsQuery)
    const instrumentsQuery = useQuery(getInstrumentOptionsQuery)

    const genresOptions = genresQuery.data ?? []
    const instrumentsOptions = instrumentsQuery.data ?? []

    const [selectedGenreIds, setSelectedGenres] = useState<string[]>([])
    const [selectedInstrumentIds, setSelectedInstruments] = useState<string[]>(
        [],
    )

    const bandQuery = useQuery(getMyBandsQuery())

    const bands = bandQuery.data ?? []

    const [title, setTitle] = useState<string>('')
    const [description, setDescription] = useState<string>('')
    const [bandId, setBandId] = useState<string>(initialBandId ?? '')

    const [isSubmitting, setIsSubmitting] = useState<boolean>(false)
    const [errorMessage, setErrorMessage] = useState<string>('')
    const [files, setFiles] = useState<File[]>([])

    const createPostMutation = useCreatePost()
    const handleRemoveFile = (index: number) => {
        setFiles((prev) => prev.filter((_, fIndex) => index !== fIndex))
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!title.trim()) {
            return
        }
        setIsSubmitting(true)
        setErrorMessage('')

        try {
            const uploadIds: string[] = []

            for (const file of files) {
                const upload = await uploadMediaFile(file, 'Post')
                uploadIds.push(upload)
            }
            await createPostMutation.mutateAsync({
                title: title.trim(),
                description: description.trim(),
                uploadIds: uploadIds,
                bandId: bandId || undefined,
                genreIds: selectedGenreIds,
                instrumentIds: selectedInstrumentIds,
            })
            onClose()
        } catch (error) {
            setErrorMessage(getApiErrorMessage(error))
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleAddGenre = (genreId: string) => {
        // meaning its already added
        if (!genreId || selectedGenreIds.includes(genreId)) {
            return
        }
        setSelectedGenres((prev) => [...prev, genreId])
    }

    const handleRemoveGenre = (genreId: string) => {
        setSelectedGenres((prev) => prev.filter((g) => g !== genreId))
    }

    const handleAddInstrument = (instrumentId: string) => {
        if (!instrumentId || selectedInstrumentIds.includes(instrumentId)) {
            return
        }
        setSelectedInstruments((prev) => [...prev, instrumentId])
    }
    const handleRemoveInstrument = (instrumentId: string) => {
        setSelectedInstruments((prev) => prev.filter((g) => g !== instrumentId))
    }
    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) {
            return
        }

        const files = Array.from(e.target.files)

        setFiles((prev) => [...prev, ...files])

        // iamgine add guitar remove guitar add guitar
        // if e does not change then react does not run the handler
        e.target.value = ''
    }

    return (
        <Modal
            onClose={onClose}
            closeDisabled={isSubmitting}
            className="max-w-lg bg-background-high"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">Create Post</h2>
                <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={onClose}
                    aria-label="Close"
                >
                    <X className="h-5 w-5" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                    <label htmlFor="post-title" className="text-sm font-medium">
                        Title
                    </label>
                    <input
                        id="post-title"
                        type="text"
                        value={title}
                        placeholder="Give your clip a title..."
                        className="w-full rounded-xl border border-foreground-low/30 px-3 py-2"
                        onChange={(e) => setTitle(e.target.value)}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="post-description"
                        className="text-sm font-medium"
                    >
                        Description
                    </label>
                    <textarea
                        id="post-description"
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter description..."
                        className="w-full rounded-xl border border-foreground-low/30 bg-background-high px-3 py-2 text-foreground-high"
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="post-genres" className="text-sm font-medium">
                        Genres
                    </label>
                    <select
                        id="post-genres"
                        value=""
                        disabled={isSubmitting}
                        onChange={(e) => handleAddGenre(e.target.value)}
                        className="w-full rounded-xl border border-foreground-low/30 bg-background-high px-3 py-2"
                    >
                        <option disabled value="">
                            Add a genre...
                        </option>
                        {genresOptions
                            .filter((go) => !selectedGenreIds.includes(go.id))
                            .map((go) => (
                                <option key={go.id} value={go.id}>
                                    {go.name}
                                </option>
                            ))}
                    </select>

                    {selectedGenreIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {selectedGenreIds.map((genreId) => {
                                const genre = genresOptions.find(
                                    (g) => g.id === genreId,
                                )

                                return (
                                    <div
                                        key={genreId}
                                        className="flex items-center gap-1 rounded-full bg-purple-400/30 px-3 py-1 text-sm"
                                    >
                                        <span>{genre?.name}</span>
                                        <button
                                            disabled={isSubmitting}
                                            type="button"
                                            onClick={() =>
                                                handleRemoveGenre(genreId)
                                            }
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-1">
                    <label
                        htmlFor="post-instruments"
                        className="text-sm font-medium"
                    >
                        Instruments
                    </label>
                    <select
                        id="post-instruments"
                        disabled={isSubmitting}
                        onChange={(e) => handleAddInstrument(e.target.value)}
                        value=""
                        className="w-full rounded-xl border border-foreground-low/30 bg-background-high px-3 py-2"
                    >
                        <option disabled value="">
                            Select an instrument
                        </option>
                        {instrumentsOptions
                            .filter(
                                (ins) =>
                                    !selectedInstrumentIds.includes(ins.id),
                            )
                            .map((ins) => (
                                <option key={`options-${ins.id}`} value={ins.id}>
                                    {ins.name}
                                </option>
                            ))}
                    </select>

                    {selectedInstrumentIds.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {selectedInstrumentIds.map((insId) => {
                                const instrument = instrumentsOptions.find(
                                    (inso) => inso.id === insId,
                                )
                                return (
                                    <div
                                        key={insId}
                                        className="flex items-center gap-1 rounded-full bg-background-medium px-3 py-1 text-sm"
                                    >
                                        <span>{instrument?.name}</span>
                                        <button
                                            disabled={isSubmitting}
                                            type="button"
                                            onClick={() =>
                                                handleRemoveInstrument(insId)
                                            }
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="post-band" className="text-sm font-medium">
                        Post as
                    </label>
                    <select
                        id="post-band"
                        value={bandId}
                        disabled={isSubmitting}
                        onChange={(e) => setBandId(e.target.value)}
                        className="w-full rounded-xl border border-foreground-low/30 bg-background-high px-3 py-2"
                    >
                        <option value="">Personal</option>
                        {bands.map((band) => (
                            <option key={band.id} value={band.id}>
                                {band.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1">
                    <label htmlFor="post-media" className="text-sm font-medium">
                        Media
                    </label>
                    <input
                        id="post-media"
                        type="file"
                        multiple
                        disabled={isSubmitting}
                        accept="image/jpeg,image/png,audio/mpeg,audio/wav,video/mp4"
                        onChange={handleFileChange}
                        className="text-sm text-foreground-low"
                    />
                </div>

                {files.length > 0 && (
                    <ul className="flex flex-col gap-1">
                        {files.map((file, i) => (
                            <li
                                key={i}
                                className="flex items-center justify-between gap-2 rounded-xl bg-background-medium px-3 py-1.5 text-sm"
                            >
                                <span className="truncate">{file.name}</span>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => handleRemoveFile(i)}
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {errorMessage && (
                    <p className="text-sm text-red-500">{errorMessage}</p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="rounded-xl bg-background-medium px-4 py-2 text-foreground-low disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        disabled={isSubmitting || !title.trim()}
                        type="submit"
                        className="rounded-xl bg-purple-400 px-4 py-2 text-foreground-high disabled:opacity-50"
                    >
                        {isSubmitting ? 'Posting...' : 'Post'}
                    </button>
                </div>
            </form>
        </Modal>
    )
}
