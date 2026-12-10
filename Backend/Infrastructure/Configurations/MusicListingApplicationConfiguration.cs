using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using PrjA.Domain.Entities;

namespace PrjA.Infrastructure.Configurations;

public class MusicListingApplicationConfiguration : IEntityTypeConfiguration<MusicListingApplication>
{
    public void Configure(EntityTypeBuilder<MusicListingApplication> builder)
    {
        builder.HasOne(mla => mla.MusicListingSlot).WithMany(s => s.Applications).HasForeignKey(mla => mla.MusicListingSlotId);
        builder.HasOne(mla => mla.ApplicantUser).WithMany().HasForeignKey(mla => mla.ApplicantUserId);

        builder.HasIndex(mla => mla.MusicListingSlotId, "IX_MusicListingApplications_SlotId_Accepted").IsUnique()
            .HasFilter("\"Status\" = 1");

        builder.HasIndex(mla => new { mla.MusicListingSlotId, mla.ApplicantUserId },
                "IX_MusicListingApplications_SlotId_Pending").IsUnique()
            .HasFilter(
                $"\"Status\" IN ({(int)MusicListingApplicationStatus.Pending}, {(int)MusicListingApplicationStatus.Accepted})");




    }
}