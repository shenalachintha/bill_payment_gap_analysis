using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LECO.Analytics.Infrastructure.Configurations
{
    public class BillConfiguration : IEntityTypeConfiguration<Bill>
    {
        public void Configure(EntityTypeBuilder<Bill> builder)
        {
            builder.ToTable("BILLS");

            builder.HasKey(b => b.BillId);

            builder.Property(b => b.BillId)
                .HasColumnName("BILL_ID")
                .HasColumnType("varchar(50)")
                .IsRequired();

            builder.Property(b => b.AccountNo)
                .HasColumnName("ACCOUNT_NO")
                .HasColumnType("varchar(50)")
                .IsRequired();

            builder.Property(b => b.PackageId)
                .HasColumnName("PACKAGE_ID")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.BillingCycleCode)
                .HasColumnName("BILLING_CYCLE_CODE")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.BillStatus)
                .HasColumnName("BILL_STATUS")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.BatchId)
                .HasColumnName("BATCH_ID")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.AssignedRoCode)
                .HasColumnName("ASSIGNED_RO_CODE")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.EnteredDate)
                .HasColumnName("ENTERED_DATE")
                .HasColumnType("datetime")
                .IsRequired();

            builder.Property(b => b.ActualRoCode)
                .HasColumnName("ACTUAL_RO_CODE")
                .HasColumnType("varchar(50)");

            builder.Property(b => b.RoBillValue)
                .HasColumnName("RO_BILL_VALUE")
                .HasColumnType("decimal(18,2)");

            builder.Property(b => b.MachineBillValue)
                .HasColumnName("MACHINE_BILL_VALUE")
                .HasColumnType("decimal(18,2)");

            builder.Property(b => b.AccountBalance)
                .HasColumnName("ACCOUNT_BALANCE")
                .HasColumnType("decimal(18,2)");

            builder.Property(b => b.PrintedBy)
                .HasColumnName("PRINTED_BY")
                .HasColumnType("varchar(100)");

            builder.Property(b => b.PrintedDate)
                .HasColumnName("PRINTED_DATE")
                .HasColumnType("datetime");

            builder.Property(b => b.LastUpdatedBy)
                .HasColumnName("LAST_UPDATED_BY")
                .HasColumnType("varchar(100)");

            builder.Property(b => b.LastUpdatedDate)
                .HasColumnName("LAST_UPDATED_DATE")
                .HasColumnType("datetime");

            // Indexes as requested
            builder.HasIndex(b => b.AccountNo).HasDatabaseName("IX_BILLS_ACCOUNT_NO");
            builder.HasIndex(b => b.EnteredDate).HasDatabaseName("IX_BILLS_ENTERED_DATE");
        }
    }
}
