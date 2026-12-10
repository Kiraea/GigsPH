import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_app/_authenticated/conversations/')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <div className="flex items-center justify-center h-full">
            <p className="text-xl font-semibold text-foreground-low">
                No Conversation Selected
            </p>
        </div>
    )
}
