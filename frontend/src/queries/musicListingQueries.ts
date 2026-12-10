// ── Enums ──
import { axiosInstance } from '#/axiosInstance.tsx'
import {
    queryOptions,
    useMutation,
    useQueryClient,
} from '@tanstack/react-query'

export type MusicListingApplicationStatus = 'Pending' | 'Accepted' | 'Withdrawn'

// ── Shared DTOs ──
export type MusicListingGenreDto = {
    id: string
    name: string
}

export type MusicListingInstrumentDto = {
    id: string
    name: string
}

export type MusicListingSlotDto = {
    id: string
    instrument: MusicListingInstrumentDto
    isFilled: boolean
    note: string | null
}

export type MusicListingDto = {
    id: string
    title: string
    description: string | null
    genre: MusicListingGenreDto | null
    city: string
    startsAt: string
    endsAt: string
    expiresAt: string
    slots: MusicListingSlotDto[]
}

// ── GetMusicListings ──
export type GetMusicListingsRequest = {
    genreId?: string
    instrumentId?: string
    city?: string
    startsAfter?: string
    page?: number
    pageSize?: number
}

export type GetMusicListingsResponse = {
    listings: MusicListingDto[]
}

// ── GetMyMusicListings ──
export type MyMusicListingDto = MusicListingDto & {
    createdAt: string
    pendingApplicationCount: number
    cancelledAt: string | null
    hasApplications: boolean
}

export type GetMyMusicListingsResponse = {
    listings: MyMusicListingDto[]
}

// ── CreateMusicListing ──
export type MusicListingSlotRequest = {
    instrumentId: string
    note?: string | null
}

export type CreateMusicListingRequest = {
    title: string
    description: string
    genreId: string | null
    city: string
    startsAt: string
    endsAt: string
    expiresAt: string
    musicListingSlotDto: MusicListingSlotRequest[]
}

export type CreateMusicListingResponse = {
    musicListingId: string
}

// ── ApplyToMusicListingSlot ──
export type ApplyToMusicListingSlotRequest = {
    note?: string | null
}

export type ApplyToMusicListingSlotResponse = {
    applicationId: string
    slotId: string
}

// ── GetMusicListingApplications ──
export type MusicListingApplicantDto = {
    applicationId: string
    applicantUserId: string
    displayName: string
    note: string | null
    status: MusicListingApplicationStatus
}

export type MusicListingSlotApplicantsDto = {
    slotId: string
    instrument: MusicListingInstrumentDto
    applicants: MusicListingApplicantDto[]
}

export type GetMusicListingApplicationsResponse = {
    slots: MusicListingSlotApplicantsDto[]
}

// ── GetMyMusicListingApplications ──
export type MyMusicListingApplicationDto = {
    applicationId: string
    musicListingId: string
    slotId: string
    instrument: MusicListingInstrumentDto
    genre: MusicListingGenreDto | null
    listingTitle: string
    city: string
    startsAt: string
    endsAt: string
    status: MusicListingApplicationStatus
    note: string | null
    createdAt: string
    listingCancelledAt: string | null
}

export type GetMyMusicListingApplicationsResponse = {
    applications: MyMusicListingApplicationDto[]
}

// ── AcceptMusicListingApplicant ──
export type AcceptMusicListingApplicantResponse = {
    applicationId: string
    slotId: string
}

// ── CancelMusicListingApplication ──
export type CancelMusicListingApplicationResponse = {
    applicationId: string
    slotId: string
}
export type CancelMusicListingResponse = {
    musicListingId: string
    cancelledAt: string
}

export type DeleteMusicListingResponse = {
    musicListingId: string
}

// ── Queries ──

const getMusicListings = async ({
    genreId,
    instrumentId,
    city,
    startsAfter,
    page = 1,
    pageSize = 20,
}: GetMusicListingsRequest = {}) => {
    const response = await axiosInstance.get<GetMusicListingsResponse>(
        '/music-listings',
        {
            params: {
                genreId: genreId ?? undefined,
                instrumentId: instrumentId ?? undefined,
                city: city ?? undefined,
                startsAfter: startsAfter ?? undefined,
                page: page,
                pageSize: pageSize,
            },
        },
    )
    return response.data
}

export const getMusicListingsQuery = ({
    genreId,
    instrumentId,
    city,
    startsAfter,
    page = 1,
    pageSize = 20,
}: GetMusicListingsRequest = {}) => {
    return queryOptions({
        queryKey: [
            'music-listings',
            { genreId, instrumentId, city, startsAfter, page, pageSize },
        ],
        queryFn: () =>
            getMusicListings({
                genreId,
                instrumentId,
                city,
                startsAfter,
                page,
                pageSize,
            }),
    })
}

const getMyMusicListings = async () => {
    const response =
        await axiosInstance.get<GetMyMusicListingsResponse>(
            `/music-listings/me`,
        )
    return response.data
}

export const getMyMusicListingsQuery = () => {
    return queryOptions({
        queryKey: ['music-listings', 'me'],
        queryFn: getMyMusicListings,
    })
}

const getMusicListingApplications = async (musicListingId: string) => {
    const response =
        await axiosInstance.get<GetMusicListingApplicationsResponse>(
            `/music-listings/${musicListingId}/applications`,
        )
    return response.data
}

export const getMusicListingApplicationsQuery = (musicListingId: string) => {
    return queryOptions({
        queryKey: ['music-listings', musicListingId, 'applications'],
        queryFn: () => getMusicListingApplications(musicListingId),
        enabled: Boolean(musicListingId),
    })
}

const getMyMusicListingApplications = async (
    status?: MusicListingApplicationStatus,
) => {
    const response =
        await axiosInstance.get<GetMyMusicListingApplicationsResponse>(
            `/music-listings/my-applications`,
            {
                params: { status: status },
            },
        )
    return response.data
}

export const getMyMusicListingApplicationsQuery = (
    status?: MusicListingApplicationStatus,
) => {
    return queryOptions({
        queryKey: ['music-listing-applications', 'me', { status }],
        queryFn: () => getMyMusicListingApplications(status),
    })
}

// ── Mutations ──

const cancelMusicListingApplication = async ({
    musicListingId,
    applicationId,
}: {
    musicListingId: string
    applicationId: string
}): Promise<CancelMusicListingApplicationResponse> => {
    const response =
        await axiosInstance.post<CancelMusicListingApplicationResponse>(
            `/music-listings/${musicListingId}/applications/${applicationId}/cancel`,
        )
    return response.data
}

export const useCancelMusicListingApplication = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: cancelMusicListingApplication,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listings'],
            })
            await queryClient.invalidateQueries({
                queryKey: ['music-listing-applications', 'me'],
            })
        },
    })
}

const createMusicListing = async (request: CreateMusicListingRequest) => {
    const response = await axiosInstance.post<CreateMusicListingResponse>(
        '/music-listings',
        request,
    )
    return response.data
}

export const useCreateMusicListing = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: createMusicListing,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listings'],
            })
        },
    })
}

const cancelMusicListing = async (musicListingId: string) => {
    const response = await axiosInstance.post<CancelMusicListingResponse>(
        `/music-listings/${musicListingId}/cancel`,
    )
    return response.data
}

export const useCancelMusicListing = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: cancelMusicListing,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listings'],
            })
        },
    })
}

const deleteMusicListing = async (musicListingId: string) => {
    const response = await axiosInstance.delete<DeleteMusicListingResponse>(
        `/music-listings/${musicListingId}`,
    )
    return response.data
}
export const useDeleteMusicListing = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: deleteMusicListing,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listings'],
            })
        },
    })
}

const applyToMusicListingSlot = async ({
    request,
    musicListingId,
    slotId,
}: {
    request: ApplyToMusicListingSlotRequest
    musicListingId: string
    slotId: string
}) => {
    const response = await axiosInstance.post<ApplyToMusicListingSlotResponse>(
        `/music-listings/${musicListingId}/slots/${slotId}/applications`,
        request,
    )
    return response.data
}

export const useApplyToMusicListingSlot = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: applyToMusicListingSlot,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listing-applications', 'me'],
            })
        },
    })
}

const acceptMusicListingApplication = async ({
    musicListingId,
    applicationId,
}: {
    musicListingId: string
    applicationId: string
}) => {
    const response =
        await axiosInstance.post<AcceptMusicListingApplicantResponse>(
            `/music-listings/${musicListingId}/applications/${applicationId}/accept`,
        )
    return response.data
}

export const useAcceptMusicListingApplication = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: acceptMusicListingApplication,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: ['music-listings'],
            })
        },
    })
}
