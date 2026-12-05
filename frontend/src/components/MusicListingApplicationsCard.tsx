import type { MyMusicListingApplicationDto } from '#/queries/musicListingQueries.ts'

function MusicListingApplicationCard(
    application: MyMusicListingApplicationDto,
) {
    let statusOption = ''
    if (application.status === 'Accepted') {
        statusOption = 'Withdraw'
    } else if (application.status === 'Pending') {
        statusOption = 'Cancel'
    } else if (application.status === 'Withdrawn') {
        statusOption = ''
    }

    return (
        <div className="flex flex-col gap-2">
            <div className="flex">
                <p>{application.listingTitle}</p>
                <p>{application.status}</p>
            </div>
            <div className="flex">
                {application.instrument.name} : {application.city} :{' '}
                {application.startsAt}
            </div>
            <button>{statusOption}</button>
        </div>
    )
}
