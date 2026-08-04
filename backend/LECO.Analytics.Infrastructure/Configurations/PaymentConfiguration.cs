using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LECO.Analytics.Infrastructure.Configurations
{
    public class PaymentConfiguration : IEntityTypeConfiguration<Payment>
    {
        public void Configure(EntityTypeBuilder<Payment> builder)
        {
            builder.ToTable("PAYMENTS");

            builder.HasKey(p => p.ReceiptNo);

            builder.Property(p => p.ReceiptNo)
                .HasColumnName("RECEIPT_NO")
                .HasColumnType("varchar(50)")
                .IsRequired();

            builder.Property(p => p.TotalAmount)
                .HasColumnName("TOTAL_AMOUNT")
                .HasColumnType("decimal(18,2)");

            builder.Property(p => p.PaymentMethodCombination)
                .HasColumnName("PAYMENT_METHOD_COMBINATION")
                .HasColumnType("int");

            builder.Property(p => p.PaymentTypeCombination)
                .HasColumnName("PAYMENT_TYPE_COMBINATION")
                .HasColumnType("int");

            builder.Property(p => p.PaymentDateTime)
                .HasColumnName("PAYMENT_DATE_TIME")
                .HasColumnType("datetime");

            builder.Property(p => p.TransactionDateTime)
                .HasColumnName("TRANSACTION_DATE_TIME")
                .HasColumnType("datetime")
                .IsRequired();

            builder.Property(p => p.CollectionPointId)
                .HasColumnName("COLLECTION_POINT_ID")
                .HasColumnType("int");

            builder.Property(p => p.AccountNo)
                .HasColumnName("ACCOUNT_NO")
                .HasColumnType("varchar(50)")
                .IsRequired();

            builder.Property(p => p.UserId)
                .HasColumnName("USER_ID")
                .HasColumnType("varchar(50)");

            builder.Property(p => p.Status)
                .HasColumnName("STATUS")
                .HasColumnType("varchar(50)");

            builder.Property(p => p.AllocatedAmount)
                .HasColumnName("ALLOCATED_AMOUNT")
                .HasColumnType("decimal(18,2)");

            builder.Property(p => p.SmsStatus)
                .HasColumnName("SMS_STATUS")
                .HasColumnType("varchar(50)");

            builder.Property(p => p.SmsDeliveryDate)
                .HasColumnName("SMS_DELIVERY_DATE")
                .HasColumnType("datetime");

            // Indexes as requested
            builder.HasIndex(p => p.AccountNo).HasDatabaseName("IX_PAYMENTS_ACCOUNT_NO");
            builder.HasIndex(p => p.TransactionDateTime).HasDatabaseName("IX_PAYMENTS_TRANSACTION_DATE_TIME");
        }
    }
}
