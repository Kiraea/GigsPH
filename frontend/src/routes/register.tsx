import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { type RegisterRequest, useRegister } from '#/queries/authQueries.ts'
import type { SubmitEvent } from 'react'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
export const Route = createFileRoute('/register')({
    component: RegisterPage,
})

function RegisterPage() {
    const navigate = useNavigate()
    const registration = useRegister()
    const submitRegister = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const email = form.get('email')
        const password = form.get('password')
        if (typeof email !== 'string' || typeof password !== 'string') {
            return
        }
        const request: RegisterRequest = { email: email, password: password }

        registration.mutate(request, {
            onSuccess: () => {
                navigate({ to: '/login' })
            },
        })
    }

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="grid w-full aspect-[3/1] max-w-4xl grid-cols-2 rounded-2xl overflow-hidden shadow-md">
                <div className="flex flex-col bg-emerald-400 items-center justify-center">
                    <div className="font-extrabold text-white text-4xl">
                        SessionPH
                    </div>
                    <div className="text-white font-semibold text-md">
                        Register
                    </div>
                </div>

                <form
                    className="bg-background-medium flex-col flex justify-center p-5"
                    onSubmit={submitRegister}
                >
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-1">
                            <label htmlFor="register-email">Email</label>
                            <input
                                id="register-email"
                                type="email"
                                name="email"
                                className="px-3 py-2"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="register-password">Password</label>
                            <input
                                id="register-password"
                                type="password"
                                name="password"
                                className="px-3 py-2"
                            />
                        </div>
                        {registration.isError && (
                            <p className="text-sm text-red-500">
                                {getApiErrorMessage(registration.error)}
                            </p>
                        )}
                        <div className="flex gap-5 items-center justify-between">
                            <div>
                                Already Registered?{' '}
                                <Link to="/login">
                                    <span className="text-emerald-500">
                                        Sign In
                                    </span>
                                </Link>
                            </div>
                            <button
                                type="submit"
                                disabled={registration.isPending}
                                className="bg-emerald-500 px-4 py-2 whitespace-nowrap font-bold rounded-xl text-white disabled:opacity-50"
                            >
                                {registration.isPending
                                    ? 'Registering...'
                                    : 'Register'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}
