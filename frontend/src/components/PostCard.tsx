import { Link } from '@tanstack/react-router'
import {
    type PostResponse,
    useRecordPostWatch,
    useUpdateLike,
} from '#/queries/postQueries.ts'
import {
    type SyntheticEvent,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react'
import { AuthContext } from '#/contexts/authContext.tsx'
import { ConvertDateTimeToReadable } from '#/utils/generalUtils.ts'
import {
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Heart,
    MessageCircle,
} from 'lucide-react'

export function PostCard({ post }: { post: PostResponse }) {
    const auth = useContext(AuthContext)
    const isLoggedIn = auth?.isLoggedIn ?? false

    const [mediaIndex, setMediaIndex] = useState<number>(0)

    const [slideFrom, setSlideFrom] = useState<'left' | 'right'>('right')
    const media = post.media[mediaIndex]

    const updateLike = useUpdateLike()
    const recordPostWatch = useRecordPostWatch()

    const cardRef = useRef<HTMLElement | null>(null)

    const hasRecordedRef = useRef<boolean>(false)

    const recordWatchOnce = () => {
        if (!isLoggedIn || hasRecordedRef.current) {
            return
        }
        hasRecordedRef.current = true
        recordPostWatch.mutate(post.id)
    }

    const handleMediaTimeUpdate = (e: SyntheticEvent<HTMLMediaElement>) => {
        if (!isLoggedIn || hasRecordedRef.current) {
            return
        }
        if (e.currentTarget.currentTime >= 3) {
            recordWatchOnce()
        }
    }
    const isCurrentMediaPlayable =
        media?.contentType?.startsWith('video/') ||
        media?.contentType?.startsWith('audio/')
    useEffect(() => {
        if (!isLoggedIn || isCurrentMediaPlayable || hasRecordedRef.current) {
            return
        }
        const element = cardRef.current

        let timer: number | null = null

        const observer = new IntersectionObserver(
            (entries) => {
                const entry = entries[0]

                if (entry.isIntersecting && timer == null) {
                    timer = window.setTimeout(() => {
                        recordWatchOnce()
                        observer.disconnect()
                    }, 4000)
                } else if (!entry.isIntersecting && timer != null) {
                    // the reason why timer != null is if clearTimeout typescript errors since timer could be null
                    // also u dont have toput !entry.isINtersecting because trace
                    clearTimeout(timer)
                    timer = null
                }
            },
            // technically u can put 2 threshhold thats why we check if timer == null as well line 55
            { threshold: 0.5 },
        )
        if (element == null) {
            return
        }

        observer.observe(element)
        return () => {
            observer.disconnect()
            if (timer != null) clearTimeout(timer)
        }
    }, [isCurrentMediaPlayable, isLoggedIn])

    const handleLike = () => {
        updateLike.mutate({
            postId: post.id,
            request: { isLiked: !post.isLiked },
        })
    }

    return (
        <article
            ref={cardRef}
            className="flex flex-col rounded-2xl border border-background-low bg-background-medium"
        >
            <div className="flex flex-col gap-4 p-5">
                <header className="flex gap-3 items-center">
                    <div className="rounded-full h-11 w-11 shrink-0 bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold flex items-center justify-center">
                        {post.publisherName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="flex flex-col">
                        {post.userId ? (
                            <Link
                                to="/users/$userId"
                                params={{ userId: post.userId }}
                                className="font-semibold text-base text-foreground-high hover:underline"
                            >
                                {post.publisherName}
                            </Link>
                        ) : post.bandId ? (
                            <Link
                                to="/bands/$bandId"
                                params={{ bandId: post.bandId }}
                                className="font-semibold text-base text-foreground-high hover:underline"
                            >
                                {post.publisherName}
                            </Link>
                        ) : (
                            <p className="font-semibold text-base text-foreground-high">
                                {post.publisherName}
                            </p>
                        )}
                        <time className="text-foreground-low text-xs">
                            {ConvertDateTimeToReadable(post.createdAt)}
                        </time>
                    </div>
                </header>

                <div className="flex flex-col gap-1.5">
                    <h2 className="font-bold text-xl text-foreground-high">
                        {post.title}
                    </h2>
                    <p className="text-sm text-foreground-medium">
                        {post.description}
                    </p>
                </div>
                {media && (
                    <div className="relative flex max-w-200 w-full gap-2 justify-between items-center self-center">
                        {post.media.length > 1 && (
                            <button
                                type="button"
                                className="absolute left-4 top-1/2 -translate-y-1/2 disabled:opacity-40"
                                disabled={mediaIndex === 0}
                                onClick={() => {
                                    setMediaIndex(mediaIndex - 1)
                                    setSlideFrom('left')
                                }}
                            >
                                <div className="rounded-full overflow-hidden p-2 bg-white/80">
                                    <ChevronLeft className="text-black" />
                                </div>
                            </button>
                        )}

                        <div className="aspect-video flex-1 bg-black rounded-2xl overflow-hidden">
                            <div
                                key={media.id}
                                className={`h-full w-full ${slideFrom == 'left' ? 'animate-[slide-from-right_180ms_ease-out] ' : 'animate-[slide-from-left_180ms_ease-out]'}`}
                            >
                                {media.contentType.startsWith('image/') && (
                                    <img
                                        src={media.url}
                                        alt={post.title}
                                        className="h-full w-full object-contain"
                                    />
                                )}

                                {media.contentType.startsWith('video/') && (
                                    <video
                                        src={media.url}
                                        controls
                                        className="h-full w-full object-contain"
                                        onTimeUpdate={handleMediaTimeUpdate}
                                        onEnded={recordWatchOnce}
                                    />
                                )}
                                {media.contentType.startsWith('audio/') && (
                                    <audio
                                        src={media.url}
                                        controls
                                        className="w-full h-full object-contain"
                                        onTimeUpdate={handleMediaTimeUpdate}
                                        onEnded={recordWatchOnce}
                                    />
                                )}
                            </div>
                        </div>

                        {post.media.length > 1 && (
                            <button
                                type="button"
                                className="absolute top-1/2 right-4 -translate-y-1/2 disabled:opacity-40"
                                disabled={mediaIndex === post.media.length - 1}
                                onClick={() => {
                                    setMediaIndex(mediaIndex + 1)
                                    setSlideFrom('right')
                                }}
                            >
                                <div className="rounded-full overflow-hidden p-2 bg-white/80">
                                    <ChevronRight className="text-black" />
                                </div>
                            </button>
                        )}
                    </div>
                )}

                {post.media.length > 1 && (
                    <div className="flex justify-center gap-2" role="status">
                        <span className="sr-only">
                            {mediaIndex + 1} out of {post.media.length}
                        </span>
                        {post.media.map((attachment, index) => (
                            <span
                                key={attachment.id}
                                aria-hidden="true"
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    index === mediaIndex
                                        ? 'w-5 bg-foreground-high'
                                        : 'w-1.5 bg-foreground-low/60'
                                }`}
                            ></span>
                        ))}
                    </div>
                )}

                {(post.genres.length > 0 || post.instruments.length > 0) && (
                    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5">
                        {post.genres.length > 0 && (
                            <>
                                <p className="text-foreground-low text-xs font-medium">
                                    Genres
                                </p>
                                <ul className="flex flex-wrap gap-1.5">
                                    {post.genres.map((genre) => (
                                        <li
                                            className="rounded-full px-3 py-0.5 text-xs font-medium bg-purple-500/15 text-purple-700 dark:text-purple-300"
                                            key={genre.id}
                                        >
                                            {genre.name}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}

                        {post.instruments.length > 0 && (
                            <>
                                <p className="text-foreground-low text-xs font-medium">
                                    Instruments
                                </p>
                                <ul className="flex flex-wrap gap-1.5">
                                    {post.instruments.map((instrument) => (
                                        <li
                                            className="rounded-full px-3 py-0.5 text-xs font-medium bg-background-low text-foreground-medium"
                                            key={instrument.id}
                                        >
                                            {instrument.name}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </div>
                )}
            </div>

            <footer className="flex items-center justify-between border-t border-background-low px-5 py-3">
                <div className="flex items-center gap-5 text-sm text-foreground-medium">
                    <button
                        type="button"
                        onClick={handleLike}
                        disabled={updateLike.isPending}
                        className="inline-flex items-center gap-1.5 hover:text-foreground-high"
                    >
                        <Heart
                            className={
                                post.isLiked
                                    ? 'fill-purple-500 stroke-purple-500'
                                    : 'text-foreground-low'
                            }
                            size={19}
                        />
                        <span>{post.likedCount}</span>
                    </button>

                    <button
                        type="button"
                        className="inline-flex items-center gap-1.5 text-foreground-low hover:text-foreground-high"
                    >
                        <MessageCircle size={19} />
                        <span>5</span>
                    </button>
                </div>

                <ExternalLink className="text-foreground-low" size={18} />
            </footer>
        </article>
    )
}
