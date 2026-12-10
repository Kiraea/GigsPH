import { axiosInstance } from '#/axiosInstance.tsx'
import { queryOptions } from '@tanstack/react-query'

export type GetUsersResponse = {
    users: PublicUserDto[]
    page: number
    pageSize: number
    totalCount: number
    hasMore: boolean
}

export type PublicUserDto = {
    id: string
    displayName: string
    instruments: PublicUserInstrumentsDto[]
    genres: PublicUserGenresDto[]
}

export type PublicUserInstrumentsDto = {
    id: string
    name: string
    isMain: boolean
}

export type PublicUserGenresDto = {
    id: string
    name: string
}

export type PublicProfileSocialLinkDto = {
    platform: 'Facebook' | 'Twitter'
    url: string
}

export type PublicProfileLocationDto = {
    country: string
    provinceState: string
    city: string
}

export type GetPublicProfileResponse = {
    firstName: string
    lastName: string
    displayName: string
    description: string | null
    genres: PublicUserGenresDto[]
    instruments: PublicUserInstrumentsDto[]
    socialLinks: PublicProfileSocialLinkDto[]
    location: PublicProfileLocationDto
}

const getUsers = async ({
    search,
    page,
    pageSize,
}: {
    search?: string
    page: number
    pageSize: number
}): Promise<GetUsersResponse> => {
    const response = await axiosInstance.get<GetUsersResponse>(`/users`, {
        params: {
            search: search?.trim() || null,
            pageSize: pageSize,
            page: page,
        },
    })
    return response.data
}

export const getUsersQuery = (
    search?: string,
    page: number = 1,
    pageSize: number = 10,
) => {
    return queryOptions({
        queryKey: ['users', search, page, pageSize],
        queryFn: () => getUsers({ search, page, pageSize }),
    })
}

const getPublicProfile = async (
    userId: string,
): Promise<GetPublicProfileResponse> => {
    const response = await axiosInstance.get<GetPublicProfileResponse>(
        `/users/${userId}/profile`,
    )
    return response.data
}

export const getPublicProfileQuery = (userId: string) => {
    return queryOptions({
        queryKey: ['users', userId, 'profile'],
        queryFn: () => getPublicProfile(userId),
        enabled: Boolean(userId),
    })
}
