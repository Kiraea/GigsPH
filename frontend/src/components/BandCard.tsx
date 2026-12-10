import { Link } from '@tanstack/react-router'
import type {
    BandMemberInstrument,
    GetMyBandResponse,
} from '#/queries/bandQueries.tsx'
import { Crown } from 'lucide-react'

export function BandCard({
    myBand,
    onInvite,
    onTransferLeadership,
    onLeave,
    onPost,
}: {
    myBand: GetMyBandResponse
    onInvite: (band: GetMyBandResponse) => void
    onTransferLeadership: (band: GetMyBandResponse) => void
    onLeave: (band: GetMyBandResponse) => void
    onPost: (band: GetMyBandResponse) => void
}) {
    const formatInstrument = (instruments: BandMemberInstrument[]) => {
        if (instruments.length === 0) return ''

        // find the main instruments
        const primary = instruments.find((ins) => ins.isMain) ?? instruments[0]

        if (instruments.length === 1) return primary.name

        return `${primary.name} + ${instruments.length - 1}`
    }

    const isLeader = myBand.myRole === 'Leader'
    const hasOtherMembers = myBand.members.length > 1

    return (
        <div className="flex flex-col text-foreground-high bg-background-medium border border-background-low p-5 gap-4 rounded-2xl">
            <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3 items-center min-w-0">
                    <div className="w-11 h-11 shrink-0 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold text-base flex items-center justify-center">
                        {myBand.name.substring(0, 1).toUpperCase()}
                    </div>
                    <div className="flex flex-col min-w-0">
                        <Link
                            to="/bands/$bandId"
                            params={{ bandId: myBand.id }}
                            className="text-xl font-bold text-foreground-high truncate hover:underline"
                        >
                            {myBand.name}
                        </Link>
                        {myBand.description && (
                            <p className="text-sm text-foreground-low">
                                {myBand.description}
                            </p>
                        )}
                    </div>
                </div>

                <span className="shrink-0 text-xs font-medium text-foreground-low">
                    {myBand.memberCount} Members
                </span>
            </div>
            <hr className="border-t border-background-low" />

            <div className="flex flex-col gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-foreground-low">
                    Lineup
                </span>

                <div className="flex flex-wrap gap-4">
                    {myBand.members.map((member) => (
                        <div key={member.userId}>
                            <div className="flex items-center gap-2.5">
                                <div className="relative h-9 w-9 shrink-0 rounded-full bg-purple-500/15 text-purple-700 dark:text-purple-300 text-sm font-semibold flex items-center justify-center">
                                    {member.displayName
                                        .substring(0, 1)
                                        .toUpperCase()}
                                    {member.role === 'Leader' && (
                                        <div className="absolute -top-1.5 -right-1">
                                            <Crown className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex flex-col gap-0.5">
                                    <Link
                                        to="/users/$userId"
                                        params={{ userId: member.userId }}
                                        className="font-semibold text-sm text-foreground-high hover:underline"
                                    >
                                        {member.displayName}
                                    </Link>

                                    {member.instruments.length > 0 && (
                                        <div className="relative group">
                                            <p
                                                className="inline-block bg-background-low text-foreground-medium rounded-full px-2.5 py-0.5 text-xs font-medium"
                                                title={member.instruments
                                                    .map((ins) => ins.name)
                                                    .join(', ')}
                                            >
                                                {formatInstrument(
                                                    member.instruments,
                                                )}
                                            </p>
                                            <div className="absolute bottom-full left-0 mb-1 w-max rounded-xl border border-background-low bg-background-high text-foreground-medium text-xs shadow-md flex-col p-2 gap-1 hidden group-hover:flex z-10">
                                                {member.instruments.map(
                                                    (ins) => (
                                                        <p key={ins.id}>
                                                            {ins.name}
                                                        </p>
                                                    ),
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <hr className="border-t border-background-low" />

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPost(myBand)}
                    className="rounded-xl bg-purple-600 hover:bg-purple-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors"
                >
                    Post As Band
                </button>

                {isLeader && (
                    <button
                        type="button"
                        onClick={() => onInvite(myBand)}
                        className="rounded-xl bg-background-low hover:opacity-90 px-3.5 py-1.5 text-xs font-medium text-foreground-high transition-opacity"
                    >
                        Invite User
                    </button>
                )}

                {isLeader && hasOtherMembers && (
                    <button
                        type="button"
                        onClick={() => onTransferLeadership(myBand)}
                        className="rounded-xl bg-background-low hover:opacity-90 px-3.5 py-1.5 text-xs font-medium text-foreground-high transition-opacity"
                    >
                        Transfer Leadership
                    </button>
                )}

                <button
                    type="button"
                    onClick={() => onLeave(myBand)}
                    className="ml-auto rounded-xl bg-red-500/15 hover:bg-red-500/25 px-3.5 py-1.5 text-xs font-medium text-red-500 transition-colors"
                >
                    Leave
                </button>
            </div>
        </div>
    )
}
