import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import { useLocation } from '@tanstack/react-router'
import { useContext } from 'react'
import {
    Handshake,
    House,
    MessagesCircle,
    Network,
    Search,
    User,
} from 'lucide-react'
import { AuthContext } from '#/contexts/authContext.tsx'
export const Route = createFileRoute('/_app')({
    component: AppLayout,
})

const sidebarLinkClass =
    'col-span-2 grid grid-cols-subgrid items-center rounded-xl px-3 py-2.5 text-sm font-medium text-foreground-medium hover:bg-background-medium transition-colors'

const activeLinkProps = {
    className:
        'bg-purple-500/15 font-semibold text-purple-700 dark:text-purple-300',
}

function AppLayout() {
    const auth = useContext(AuthContext)
    const pathname = useLocation({
        select: (location) => location.pathname,
    })
    if (pathname == '/onboarding') {
        return <Outlet />
    }

    return (
        <div className="grid-cols-[260px_minmax(0,1fr)] grid min-h-screen bg-background-high">
            <nav className="sticky self-start bg-background-high border-r border-background-low h-dvh gap-8 top-0 col-start-1 flex-col flex p-4">
                <div className="flex items-center gap-2.5 px-2 pt-1">
                    <img
                        src="/media/logo.png"
                        alt="SessionPH"
                        className="h-8 w-8 shrink-0"
                    />
                    <h1 className="text-2xl font-bold tracking-tight text-foreground-high">
                        SessionPH
                    </h1>
                </div>

                <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 w-full">
                    <Link
                        to="/feed"
                        className={sidebarLinkClass}
                        activeProps={activeLinkProps}
                    >
                        <span className="flex items-center">
                            <House className="h-5 w-5" />
                        </span>
                        <span>Feed</span>
                    </Link>
                    <Link
                        to="/conversations"
                        className={sidebarLinkClass}
                        activeProps={activeLinkProps}
                    >
                        <span className="flex items-center">
                            <MessagesCircle className="h-5 w-5" />
                        </span>
                        <span>Messages</span>
                    </Link>
                    <Link
                        to="/discover"
                        className={sidebarLinkClass}
                        activeProps={activeLinkProps}
                    >
                        <span className="flex items-center">
                            <Search className="h-5 w-5" />
                        </span>
                        <span>Discover</span>
                    </Link>
                    <Link
                        to="/music-listings"
                        className={sidebarLinkClass}
                        activeProps={activeLinkProps}
                    >
                        <span className="flex items-center">
                            <Network className="h-5 w-5" />
                        </span>
                        <span>Music Listings</span>
                    </Link>
                    <Link
                        to="/bands"
                        className={sidebarLinkClass}
                        activeProps={activeLinkProps}
                    >
                        <span className="flex items-center">
                            <Handshake className="h-5 w-5" />
                        </span>
                        <span>Bands</span>
                    </Link>
                    {auth?.user?.id && (
                        <Link
                            to="/users/$userId"
                            params={{ userId: auth.user.id }}
                            className={sidebarLinkClass}
                            activeProps={activeLinkProps}
                        >
                            <span className="flex items-center">
                                <User className="h-5 w-5" />
                            </span>
                            <span>Profile</span>
                        </Link>
                    )}
                </div>
            </nav>
            <div className="col-start-2 min-w-0">
                <Outlet />
            </div>
        </div>
    )
}
