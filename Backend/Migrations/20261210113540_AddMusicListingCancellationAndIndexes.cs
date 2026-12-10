using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PrjA.Migrations
{
    /// <inheritdoc />
    public partial class AddMusicListingCancellationAndIndexes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_MusicListingApplications_MusicListingSlotId",
                table: "MusicListingApplications");

            migrationBuilder.AddColumn<DateTime>(
                name: "CancelledAt",
                table: "MusicListings",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_MusicListingApplications_SlotId_Accepted",
                table: "MusicListingApplications",
                column: "MusicListingSlotId",
                unique: true,
                filter: "\"Status\" = 1");

            migrationBuilder.CreateIndex(
                name: "IX_MusicListingApplications_SlotId_Pending",
                table: "MusicListingApplications",
                columns: new[] { "MusicListingSlotId", "ApplicantUserId" },
                unique: true,
                filter: "\"Status\" IN (0, 1)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_MusicListingApplications_SlotId_Accepted",
                table: "MusicListingApplications");

            migrationBuilder.DropIndex(
                name: "IX_MusicListingApplications_SlotId_Pending",
                table: "MusicListingApplications");

            migrationBuilder.DropColumn(
                name: "CancelledAt",
                table: "MusicListings");

            migrationBuilder.CreateIndex(
                name: "IX_MusicListingApplications_MusicListingSlotId",
                table: "MusicListingApplications",
                column: "MusicListingSlotId");
        }
    }
}
