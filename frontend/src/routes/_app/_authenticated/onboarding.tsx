import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useContext, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'
import {
    getGenresOptionsQuery,
    getInstrumentOptionsQuery,
    type OnboardingRequest,
    useOnboarding,
} from '#/queries/OnboardingQueries.ts'
import { AuthContext } from '#/contexts/authContext.tsx'
import { getApiErrorMessage } from '#/utils/getApiErrorMessage.ts'

export const Route = createFileRoute('/_app/_authenticated/onboarding')({
    component: OnboardingPage,
    loader: async ({ context }) => {
        await Promise.all([
            context.queryClient.query(getGenresOptionsQuery),
            context.queryClient.query(getInstrumentOptionsQuery),
        ])
    },
    pendingComponent: () => <p>Loading Existing Genres and Instruments</p>,
    errorComponent: () => <p>Something went wrong</p>,
})

// so its not read as string[] which would be wrong cause no need to push values
// its readonly now
const PLATFORMS = ['Facebook', 'Twitter'] as const
type Platform = (typeof PLATFORMS)[number]

type SocialLink = {
    platform: Platform
    url: string
}

type Location = {
    city: string
    country: string
    provinceState: string
    latitude: number | undefined
    longitude: number | undefined
}

type Profile = {
    firstName: string
    lastName: string
    displayName: string
    description: string
    socialLinks: SocialLink[]
    location: Location
}

type Instruments = {
    id: string
    isMain: boolean
}

type StateSearchResponse = {
    results?: {
        state?: string
        place_id?: string
        lat?: number
        lon?: number
    }[]
}

type ProvinceStateOption = {
    state: string
    place_id: string
    lat: number
    lon: number
}
type CityResponse = {
    results?: {
        city?: string
        lat: number
        lon: number
    }[]
}

type CityOption = {
    city: string
    lat: number
    lon: number
}

function OnboardingPage() {
    const auth = useContext(AuthContext)
    const navigate = useNavigate()
    const onboarding = useOnboarding()

    const handleSubmit = () => {
        const request: OnboardingRequest = {
            firstName: profile.firstName.trim(),
            lastName: profile.lastName.trim(),
            displayName: profile.displayName.trim(),
            description: profile.description.trim() || null,
            genreIds: selectedGenres,
            instruments: selectedInstruments.map((instrument) => ({
                instrumentId: instrument.id,
                isMain: instrument.isMain,
            })),
            socialLinks: profile.socialLinks
                .filter((sl) => sl.url.trim() !== '')
                .map((sl) => ({
                    platform: sl.platform,
                    url: sl.url.trim(),
                })),
            location: {
                country: profile.location.country.trim(),
                provinceState: profile.location.provinceState.trim(),
                city: profile.location.city.trim(),
            },
        }

        onboarding.mutate(request, {
            onSuccess: (response) => {
                auth?.setUser((prev) => {
                    return prev
                        ? {
                              ...prev,
                              displayName: response.displayName,
                              isOnboarded: response.isOnboarded,
                          }
                        : prev
                })
                navigate({ to: '/feed' })
            },
        })
    }

    const changeSocialLink = (
        rowIndex: number,
        platform: Platform,
        url: string,
    ) => {
        setProfile((prev) => ({
            ...prev,
            socialLinks: prev.socialLinks.map((sl, index) =>
                index === rowIndex ? { platform: platform, url: url } : sl,
            ),
        }))
    }

    const step = ['Profile', 'Genres', 'Instruments', 'Review']
    const [currentStep, setCurrentStep] = useState(0)

    const { data: genresData = [] } = useQuery(getGenresOptionsQuery)
    const { data: instrumentsData = [] } = useQuery(getInstrumentOptionsQuery)

    const [genres, setGenres] = useState<string[]>([''])
    const [instruments, setInstruments] = useState<Instruments[]>([
        {
            id: '',
            isMain: false,
        },
    ])

    const changeInstrument = (
        rowIndex: number,
        selectedId: string,
        isMain: boolean,
    ) => {
        setInstruments((prev) => {
            const updated = [...prev]
            // reason why [...] is because 1. u cant edit state directly, [.. allows for creation of new array diff memory
            updated[rowIndex] = {
                id: selectedId,
                isMain: isMain,
            }
            return updated
        })
    }

    const [provinceStateOptions, setProvinceStateOptions] = useState<
        ProvinceStateOption[]
    >([])
    const [cityOptions, setCityOptions] = useState<CityOption[]>([])

    const changeCity = (city: string) => {
        const getCityProperties = cityOptions.find(
            (cityOption) => cityOption.city === city,
        )

        setProfile((prev) => {
            return {
                ...prev,
                location: {
                    ...prev.location,
                    city: city,
                    latitude: getCityProperties?.lat,
                    longitude: getCityProperties?.lon,
                },
            }
        })
    }

    const [profile, setProfile] = useState<Profile>({
        firstName: '',
        lastName: '',
        displayName: '',
        description: '',
        socialLinks: [], // can do [] as SocialLink[]
        location: {
            city: '',
            country: 'Philippines',
            provinceState: '',
            latitude: undefined,
            longitude: undefined,
        },
    })

    useEffect(() => {
        let ignoreResult = false
        const text = profile.location.provinceState.trim()
        if (text.length < 3) return

        const timer = setTimeout(async () => {
            const parameters = new URLSearchParams({
                text: text,
                type: 'state',
                limit: '5',
                filter: 'countrycode:ph',
                apiKey: import.meta.env.VITE_GEOAPIFY_API_KEY,
                format: 'json',
            })

            try {
                const response = await axios.get<StateSearchResponse>(
                    `https://api.geoapify.com/v1/geocode/autocomplete?${parameters}`,
                )
                const availableStates = (response.data.results ?? []).filter(
                    (row): row is ProvinceStateOption =>
                        typeof row.state === 'string' &&
                        row.state.length > 0 &&
                        typeof row.place_id === 'string' &&
                        row.place_id.length > 0 &&
                        typeof row.lat === 'number' &&
                        typeof row.lon === 'number',
                )

                if (!ignoreResult) {
                    setProvinceStateOptions(availableStates)
                }
            } catch (e) {
                console.error(e)
            }
        }, 400)

        return () => {
            clearTimeout(timer)
            ignoreResult = true
        }
    }, [profile.location.provinceState])

    const provinceStateValid = provinceStateOptions.some(
        (province) => province.state === profile.location.provinceState,
    )

    useEffect(() => {
        let ignoreResult = false
        const text = profile.location.city.trim()
        if (text.length < 3) return
        if (!provinceStateValid) {
            return
        }
        const provinceObject = provinceStateOptions.find(
            (p) => p.state === profile.location.provinceState,
        )
        if (!provinceObject) {
            return
        }
        const timer = setTimeout(async () => {
            const parameters = new URLSearchParams({
                text: text,
                type: 'city',
                limit: '5',
                filter: `countrycode:ph`,
                bias: `proximity:${provinceObject.lon},${provinceObject.lat}`,
                apiKey: import.meta.env.VITE_GEOAPIFY_API_KEY,
                format: 'json',
            })

            try {
                const response = await axios.get<CityResponse>(
                    `https://api.geoapify.com/v1/geocode/autocomplete?${parameters}`,
                )

                const seen = new Set<string>()

                const availableCities = (response.data.results ?? []).filter(
                    (row): row is CityOption =>
                        typeof row.city === 'string' &&
                        row.city.length > 0 &&
                        typeof row.lat === 'number' &&
                        typeof row.lon === 'number',
                )

                const uniqueCities = availableCities.filter((c) => {
                    if (seen.has(c.city)) {
                        return false
                    }
                    seen.add(c.city)
                    return true
                })
                if (!ignoreResult) {
                    setCityOptions(uniqueCities)
                }
            } catch (e) {
                console.error(e)
            }
        }, 400)

        return () => {
            clearTimeout(timer)
            ignoreResult = true
        }
    }, [
        profile.location.city,
        profile.location.provinceState,
        provinceStateValid,
    ])

    function changeGenre(rowIndex: number, selectedId: string) {
        setGenres((prev) =>
            prev.map((genreId, index) =>
                index === rowIndex ? selectedId : genreId,
            ),
        )
    }

    const selectedGenres = genres.filter((id) => id !== '')
    const selectedInstruments = instruments.filter(
        (instrument) => instrument.id !== '',
    )

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="flex flex-col w-1/2 gap-2 ">
                <div className="flex gap-2 border-foreground-high p-5 border-2 rounded-2xl">
                    {step.map((stepName, index) => (
                        <button
                            key={stepName}
                            type="button"
                            className={`flex-1 rounded-xl border p-3 ${
                                currentStep === index
                                    ? 'bg-purple-200 font-semibold'
                                    : ''
                            }`}
                            onClick={() => setCurrentStep(index)}
                        >
                            {stepName}
                        </button>
                    ))}
                </div>
                <div className="flex flex-col gap-2 border-2 border-foreground-high rounded-2xl min-h-96 p-6">
                    {currentStep === 0 && (
                        <>
                            <label>Firstname</label>
                            <input
                                type="text"
                                value={profile.firstName}
                                onChange={(e) =>
                                    setProfile((previous) => {
                                        return {
                                            ...previous,
                                            firstName: e.target.value,
                                        }
                                    })
                                }
                            />

                            <label>Lastname</label>
                            <input
                                type="text"
                                value={profile.lastName}
                                onChange={(e) =>
                                    setProfile((previous) => {
                                        return {
                                            ...previous,
                                            lastName: e.target.value,
                                        }
                                    })
                                }
                            />

                            <label>DisplayName</label>
                            <input
                                type="text"
                                value={profile.displayName}
                                onChange={(e) =>
                                    setProfile((previous) => {
                                        return {
                                            ...previous,
                                            displayName: e.target.value,
                                        }
                                    })
                                }
                            />

                            <label>Description</label>
                            <input
                                type="text"
                                value={profile.description}
                                onChange={(e) =>
                                    setProfile((previous) => {
                                        return {
                                            ...previous,
                                            description: e.target.value,
                                        }
                                    })
                                }
                            />
                            <label>Country</label>
                            <input
                                type="text"
                                value={profile.location.country}
                                readOnly
                            />

                            <label>Province/State</label>
                            <input
                                list="province-state-options"
                                type="text"
                                value={profile.location.provinceState}
                                onChange={(e) => {
                                    setCityOptions([])
                                    setProfile((previous) => {
                                        return {
                                            ...previous,
                                            location: {
                                                ...previous.location,
                                                provinceState: e.target.value,
                                                city: '',
                                                latitude: undefined,
                                                longitude: undefined,
                                            },
                                        }
                                    })
                                }}
                            />
                            <datalist id="province-state-options">
                                {provinceStateOptions.map((option) => {
                                    return (
                                        <option
                                            key={option.state}
                                            value={option.state}
                                        >
                                            {option.state}
                                        </option>
                                    )
                                })}
                            </datalist>

                            <label>City</label>

                            <input
                                type="text"
                                list="city-options"
                                value={profile.location.city}
                                disabled={!provinceStateValid}
                                onChange={(e) => changeCity(e.target.value)}
                            />
                            <datalist id="city-options">
                                {cityOptions.map((option) => (
                                    <option
                                        key={option.city}
                                        value={option.city}
                                    >
                                        {option.city}
                                    </option>
                                ))}
                            </datalist>
                            <label>SocialLinks</label>

                            {profile.socialLinks.map((socialLink, index) => {
                                return (
                                    <div className="flex gap-2" key={index}>
                                        <select
                                            value={socialLink.platform}
                                            onChange={(e) =>
                                                changeSocialLink(
                                                    index,
                                                    e.target.value as Platform,
                                                    socialLink.url,
                                                )
                                            }
                                        >
                                            {PLATFORMS.map((platform) => (
                                                <option
                                                    key={platform}
                                                    value={platform}
                                                >
                                                    {platform}
                                                </option>
                                            ))}
                                        </select>
                                        <input
                                            type="text"
                                            className="flex-1"
                                            value={socialLink.url}
                                            onChange={(e) =>
                                                changeSocialLink(
                                                    index,
                                                    socialLink.platform,
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </div>
                                )
                            })}

                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    className="rounded-lg border px-3 py-1"
                                    onClick={() => {
                                        // max 4
                                        if (profile.socialLinks.length > 3) {
                                            return
                                        }
                                        setProfile((prev) => ({
                                            ...prev,
                                            socialLinks: [
                                                ...prev.socialLinks,
                                                {
                                                    platform: 'Facebook',
                                                    url: '',
                                                },
                                            ],
                                        }))
                                    }}
                                >
                                    +
                                </button>

                                <button
                                    type="button"
                                    className="rounded-lg border px-3 py-1"
                                    onClick={() => {
                                        // they dont need a social link
                                        if (profile.socialLinks.length === 0) {
                                            return
                                        }
                                        setProfile((prev) => ({
                                            ...prev,
                                            socialLinks: prev.socialLinks.slice(
                                                0,
                                                prev.socialLinks.length - 1,
                                            ),
                                        }))
                                    }}
                                >
                                    -
                                </button>
                            </div>
                        </>
                    )}
                    {currentStep === 1 && (
                        <>
                            {genres.map((genreId, index) => (
                                <div key={index} className="flex flex-col">
                                    <label>Genre {index + 1}</label>
                                    <select
                                        id={`genre-${index}`}
                                        value={genreId}
                                        onChange={(e) => {
                                            changeGenre(index, e.target.value)
                                        }}
                                    >
                                        <option value="" disabled>
                                            Select a Genre
                                        </option>
                                        {genresData.map((genre) => (
                                            <option
                                                key={`option-${genre.id}`}
                                                value={genre.id}
                                            >
                                                {genre.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                            <div className="flex gap-2 justify-end w-full">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (genres.length < 5) {
                                            setGenres((prev) => [...prev, ''])
                                        }
                                    }}
                                    className="bg-green-300 px-3 py-1 rounded-lg"
                                >
                                    Add Genre +
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (genres.length > 1) {
                                            setGenres((prev) =>
                                                prev.slice(0, -1),
                                            )
                                        }
                                    }}
                                    className="bg-green-300 px-3 py-1 rounded-lg"
                                >
                                    Remove -
                                </button>
                            </div>
                        </>
                    )}

                    {currentStep === 2 && (
                        <>
                            <label>Select what instrument you play</label>

                            {instruments.map((instrument, index) => (
                                <div key={`instrument-${index}`}>
                                    <label>Instrument {index + 1}</label>
                                    <div className="flex gap-2 items-center">
                                        <select
                                            value={instrument.id}
                                            onChange={(e) =>
                                                changeInstrument(
                                                    index,
                                                    e.target.value,
                                                    instrument.isMain,
                                                )
                                            }
                                        >
                                            <option value="" disabled>
                                                Select an instrument
                                            </option>

                                            {instrumentsData.map(
                                                (instrument) => (
                                                    <option
                                                        key={instrument.id}
                                                        value={instrument.id}
                                                    >
                                                        {instrument.name}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <label className="flex items-center gap-1 text-sm">
                                            <input
                                                type="checkbox"
                                                checked={instrument.isMain}
                                                onChange={(e) =>
                                                    changeInstrument(
                                                        index,
                                                        instrument.id,
                                                        e.target.checked,
                                                    )
                                                }
                                            />
                                            Main
                                        </label>
                                    </div>
                                </div>
                            ))}

                            <div className="flex gap-2 justify-end w-full">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (instruments.length < 4) {
                                            setInstruments((prev) => [
                                                ...prev,
                                                {
                                                    id: '',
                                                    isMain: false,
                                                },
                                            ])
                                        }
                                    }}
                                    className="bg-green-300 px-3 py-1 rounded-lg"
                                >
                                    Add Instrument +
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        if (instruments.length > 1) {
                                            setInstruments((prev) =>
                                                prev.slice(0, -1),
                                            )
                                        }
                                    }}
                                    className="bg-green-300 px-3 py-1 rounded-lg"
                                >
                                    Remove -
                                </button>
                            </div>
                        </>
                    )}
                    {currentStep === 3 && (
                        <section className="flex flex-col gap-4">
                            <h2>Review your information</h2>
                            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3">
                                <dt>First name</dt>
                                <dd>
                                    {profile.firstName.trim() || 'Not provided'}
                                </dd>

                                <dt>Last name</dt>
                                <dd>
                                    {profile.lastName.trim() || 'Not provided'}
                                </dd>

                                <dt>Display name</dt>
                                <dd>
                                    {profile.displayName.trim() ||
                                        'Not provided'}
                                </dd>

                                <dt>Description</dt>
                                <dd className="whitespace-pre-wrap break-words">
                                    {profile.description.trim() ||
                                        'Not provided'}
                                </dd>

                                <dt>Location</dt>
                                <dd>
                                    {[
                                        profile.location.city,
                                        profile.location.provinceState,
                                        profile.location.country,
                                    ]
                                        .filter((part) => part.trim() !== '')
                                        .join(', ') || 'Not provided'}
                                </dd>

                                <dt>Genres</dt>
                                <dd>
                                    {selectedGenres.length > 0 ? (
                                        <ul>
                                            {selectedGenres.map((id, index) => (
                                                <li key={`${id}-${index}`}>
                                                    {genresData.find(
                                                        (genre) =>
                                                            genre.id === id,
                                                    )?.name || 'Unknown genre'}
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        'None selected'
                                    )}
                                </dd>

                                <dt>Instruments</dt>
                                <dd>
                                    {selectedInstruments.length > 0 ? (
                                        <ul>
                                            {selectedInstruments.map(
                                                (instrument, index) => (
                                                    <li
                                                        key={`${instrument.id}-${index}`}
                                                    >
                                                        {instrumentsData.find(
                                                            (option) =>
                                                                option.id ===
                                                                instrument.id,
                                                        )?.name ||
                                                            'Unknown instrument'}
                                                        {instrument.isMain &&
                                                            ' (Main)'}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : (
                                        'None selected'
                                    )}
                                </dd>

                                <dt>Social links</dt>
                                <dd>
                                    {profile.socialLinks.length > 0 ? (
                                        <ul>
                                            {profile.socialLinks.map(
                                                (link, index) => (
                                                    <li
                                                        key={`${link.platform}-${index}`}
                                                    >
                                                        {link.platform}:{' '}
                                                        {link.url}
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    ) : (
                                        'None added'
                                    )}
                                </dd>
                            </dl>
                            {onboarding.isError && (
                                <p className="text-red-500 text-sm">
                                    {getApiErrorMessage(onboarding.error)}
                                </p>
                            )}
                            <button
                                type="button"
                                onClick={handleSubmit}
                                disabled={onboarding.isPending}
                                className="self-end bg-purple-400 px-4 py-2 rounded-xl text-foreground-high disabled:opacity-50"
                            >
                                {onboarding.isPending
                                    ? 'Submitting...'
                                    : 'Submit'}
                            </button>
                        </section>
                    )}
                </div>
            </div>
        </div>
    )
}
