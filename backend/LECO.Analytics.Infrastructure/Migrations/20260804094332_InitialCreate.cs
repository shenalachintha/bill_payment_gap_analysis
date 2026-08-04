using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LECO.Analytics.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "BILLS",
                columns: table => new
                {
                    BILL_ID = table.Column<string>(type: "varchar(50)", nullable: false),
                    ACCOUNT_NO = table.Column<string>(type: "varchar(50)", nullable: false),
                    PACKAGE_ID = table.Column<string>(type: "varchar(50)", nullable: false),
                    BILLING_CYCLE_CODE = table.Column<string>(type: "varchar(50)", nullable: false),
                    BILL_STATUS = table.Column<string>(type: "varchar(50)", nullable: false),
                    BATCH_ID = table.Column<string>(type: "varchar(50)", nullable: false),
                    ASSIGNED_RO_CODE = table.Column<string>(type: "varchar(50)", nullable: false),
                    ENTERED_DATE = table.Column<DateTime>(type: "datetime", nullable: false),
                    ACTUAL_RO_CODE = table.Column<string>(type: "varchar(50)", nullable: false),
                    RO_BILL_VALUE = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    MACHINE_BILL_VALUE = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    ACCOUNT_BALANCE = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PRINTED_BY = table.Column<string>(type: "varchar(100)", nullable: false),
                    PRINTED_DATE = table.Column<DateTime>(type: "datetime", nullable: true),
                    LAST_UPDATED_BY = table.Column<string>(type: "varchar(100)", nullable: false),
                    LAST_UPDATED_DATE = table.Column<DateTime>(type: "datetime", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BILLS", x => x.BILL_ID);
                });

            migrationBuilder.CreateTable(
                name: "PAYMENTS",
                columns: table => new
                {
                    RECEIPT_NO = table.Column<string>(type: "varchar(50)", nullable: false),
                    TOTAL_AMOUNT = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    PAYMENT_METHOD_COMBINATION = table.Column<int>(type: "int", nullable: false),
                    PAYMENT_TYPE_COMBINATION = table.Column<int>(type: "int", nullable: false),
                    PAYMENT_DATE_TIME = table.Column<DateTime>(type: "datetime", nullable: false),
                    TRANSACTION_DATE_TIME = table.Column<DateTime>(type: "datetime", nullable: false),
                    COLLECTION_POINT_ID = table.Column<int>(type: "int", nullable: false),
                    ACCOUNT_NO = table.Column<string>(type: "varchar(50)", nullable: false),
                    USER_ID = table.Column<string>(type: "varchar(50)", nullable: false),
                    STATUS = table.Column<string>(type: "varchar(50)", nullable: false),
                    ALLOCATED_AMOUNT = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    SMS_STATUS = table.Column<string>(type: "varchar(50)", nullable: false),
                    SMS_DELIVERY_DATE = table.Column<DateTime>(type: "datetime", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PAYMENTS", x => x.RECEIPT_NO);
                });

            migrationBuilder.CreateIndex(
                name: "IX_BILLS_ACCOUNT_NO",
                table: "BILLS",
                column: "ACCOUNT_NO");

            migrationBuilder.CreateIndex(
                name: "IX_BILLS_ENTERED_DATE",
                table: "BILLS",
                column: "ENTERED_DATE");

            migrationBuilder.CreateIndex(
                name: "IX_PAYMENTS_ACCOUNT_NO",
                table: "PAYMENTS",
                column: "ACCOUNT_NO");

            migrationBuilder.CreateIndex(
                name: "IX_PAYMENTS_TRANSACTION_DATE_TIME",
                table: "PAYMENTS",
                column: "TRANSACTION_DATE_TIME");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BILLS");

            migrationBuilder.DropTable(
                name: "PAYMENTS");
        }
    }
}
