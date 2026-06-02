using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CandidatesPortal.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddCandidatesTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<decimal>(
                name: "DesiredSalary",
                table: "Candidates",
                type: "decimal(9,0)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(19,0)");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<decimal>(
                name: "DesiredSalary",
                table: "Candidates",
                type: "decimal(19,0)",
                nullable: false,
                oldClrType: typeof(decimal),
                oldType: "decimal(9,0)");
        }
    }
}
