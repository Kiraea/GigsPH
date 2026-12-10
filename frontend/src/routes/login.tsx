import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { type LoginRequest, useLogin } from '#/queries/authQueries.ts'
import { type SubmitEvent, useContext } from 'react'
import { AuthContext, type UserType } from '#/contexts/authContext.tsx'
import { axiosInstance } from '#/axiosInstance.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'
export const Route = createFileRoute('/login')({
    component: LoginPage,
})

function LoginPage() {
    const login = useLogin()
    const auth = useContext(AuthContext)
    const navigate = useNavigate()
    const submitLogin = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = new FormData(e.currentTarget)
        const usernameOrEmail = form.get('usernameOrEmail')
        const password = form.get('password')
        if (
            typeof usernameOrEmail !== 'string' ||
            typeof password !== 'string'
        ) {
            return
        }
        const request: LoginRequest = {
            usernameOrEmail: usernameOrEmail,
            password: password,
        }
        login.mutate(request, {
            onSuccess: async () => {
                const response =
                    await axiosInstance.get<UserType>('/checkToken')
                const user = response.data
                auth?.setUser(user)
                auth?.setIsLoggedIn(true)
                await navigate({
                    to: user.isOnboarded ? '/feed' : `/onboarding`,
                })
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
                        Login
                    </div>
                </div>

                <form
                    className="bg-background-medium flex-col flex justify-center p-5"
                    onSubmit={submitLogin}
                >
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-1">
                            <label htmlFor="login-username">Username</label>
                            <input
                                id="login-username"
                                type="text"
                                name="usernameOrEmail"
                                className="px-3 py-2"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label htmlFor="login-password">Password</label>
                            <input
                                id="login-password"
                                type="password"
                                name="password"
                                className="px-3 py-2"
                            />
                        </div>
                        {login.isError && (
                            <p className="text-sm text-red-500">
                                {getApiErrorMessage(login.error)}
                            </p>
                        )}
                        <div className="flex gap-5 items-center justify-between">
                            <div>
                                Don't have an Account yet?{' '}
                                <Link to="/register">
                                    <span className="text-emerald-500">
                                        Register
                                    </span>
                                </Link>
                            </div>
                            <button
                                type="submit"
                                disabled={login.isPending}
                                className="bg-emerald-500 px-4 py-2 whitespace-nowrap font-bold rounded-xl text-white disabled:opacity-50"
                            >
                                {login.isPending ? 'Logging in...' : 'Login'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}
