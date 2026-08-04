using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.Common;
using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LECO.Analytics.Infrastructure.Data
{
    public static class DbInitializer
    {
        public static async Task SeedDataAsync(LecoDbContext context)
        {
            await context.Database.EnsureCreatedAsync();

            // Seed Users if empty
            if (!await context.Users.AnyAsync())
            {
                var adminUser = new User
                {
                    Username = "admin",
                    Email = "admin@leco.lk",
                    PasswordHash = PasswordHasher.HashPassword("admin123"),
                    Role = "Admin",
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                await context.Users.AddAsync(adminUser);
                await context.SaveChangesAsync();
            }

            if (await context.Bills.AnyAsync() || await context.Payments.AnyAsync())
            {
                return; // DB has been seeded already
            }

            var bills = new List<Bill>
            {
                // 1st Week (0-7 Days): 2 Customers
                new Bill { BillId = "BILL-2026-001", AccountNo = "ACC-100101", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 4500.00m, RoBillValue = 4500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-2026-002", AccountNo = "ACC-100102", PackageId = "COM-C1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 12800.50m, RoBillValue = 12800.50m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },

                // 2nd Week (8-14 Days): 3 Customers
                new Bill { BillId = "BILL-2026-003", AccountNo = "ACC-100103", PackageId = "DOM-R2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-NEG-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 6200.00m, RoBillValue = 6200.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-2026-004", AccountNo = "ACC-100104", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-KAL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 3850.75m, RoBillValue = 3850.75m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-2026-005", AccountNo = "ACC-100105", PackageId = "IND-I1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-03", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 45900.00m, RoBillValue = 45900.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },

                // 3rd Week (15-21 Days): 2 Customers
                new Bill { BillId = "BILL-2026-006", AccountNo = "ACC-100106", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-MOR-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 5120.00m, RoBillValue = 5120.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-2026-007", AccountNo = "ACC-100107", PackageId = "COM-C2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 28400.00m, RoBillValue = 28400.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },

                // 4th Week (22-28 Days): 2 Customers
                new Bill { BillId = "BILL-2026-008", AccountNo = "ACC-100108", PackageId = "DOM-R2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-NEG-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 7400.25m, RoBillValue = 7400.25m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-2026-009", AccountNo = "ACC-100109", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-KAL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 2950.00m, RoBillValue = 2950.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },

                // Late (>28 Days): 1 Customer
                new Bill { BillId = "BILL-2026-010", AccountNo = "ACC-100110", PackageId = "IND-I2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 89000.00m, RoBillValue = 89000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) }
            };

            var payments = new List<Payment>
            {
                // 1st Week (0-7 Days Gap)
                new Payment { ReceiptNo = "REC-2026-001", AccountNo = "ACC-100101", TotalAmount = 4500.00m, AllocatedAmount = 4500.00m, TransactionDateTime = new DateTime(2026, 6, 4, 10, 15, 0), PaymentDateTime = new DateTime(2026, 6, 4, 10, 15, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 3 Days Gap
                new Payment { ReceiptNo = "REC-2026-002", AccountNo = "ACC-100102", TotalAmount = 12800.50m, AllocatedAmount = 12800.50m, TransactionDateTime = new DateTime(2026, 6, 7, 14, 30, 0), PaymentDateTime = new DateTime(2026, 6, 7, 14, 30, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 6 Days Gap

                // 2nd Week (8-14 Days Gap)
                new Payment { ReceiptNo = "REC-2026-003", AccountNo = "ACC-100103", TotalAmount = 6200.00m, AllocatedAmount = 6200.00m, TransactionDateTime = new DateTime(2026, 6, 10, 09, 00, 0), PaymentDateTime = new DateTime(2026, 6, 10, 09, 00, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 9 Days Gap
                new Payment { ReceiptNo = "REC-2026-004", AccountNo = "ACC-100104", TotalAmount = 3850.75m, AllocatedAmount = 3850.75m, TransactionDateTime = new DateTime(2026, 6, 12, 11, 45, 0), PaymentDateTime = new DateTime(2026, 6, 12, 11, 45, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 11 Days Gap
                new Payment { ReceiptNo = "REC-2026-005", AccountNo = "ACC-100105", TotalAmount = 45900.00m, AllocatedAmount = 45900.00m, TransactionDateTime = new DateTime(2026, 6, 15, 16, 20, 0), PaymentDateTime = new DateTime(2026, 6, 15, 16, 20, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" }, // 14 Days Gap

                // 3rd Week (15-21 Days Gap)
                new Payment { ReceiptNo = "REC-2026-006", AccountNo = "ACC-100106", TotalAmount = 5120.00m, AllocatedAmount = 5120.00m, TransactionDateTime = new DateTime(2026, 6, 17, 13, 10, 0), PaymentDateTime = new DateTime(2026, 6, 17, 13, 10, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 16 Days Gap
                new Payment { ReceiptNo = "REC-2026-007", AccountNo = "ACC-100107", TotalAmount = 28400.00m, AllocatedAmount = 28400.00m, TransactionDateTime = new DateTime(2026, 6, 21, 15, 00, 0), PaymentDateTime = new DateTime(2026, 6, 21, 15, 00, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 20 Days Gap

                // 4th Week (22-28 Days Gap)
                new Payment { ReceiptNo = "REC-2026-008", AccountNo = "ACC-100108", TotalAmount = 7400.25m, AllocatedAmount = 7400.25m, TransactionDateTime = new DateTime(2026, 6, 24, 09, 30, 0), PaymentDateTime = new DateTime(2026, 6, 24, 09, 30, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 23 Days Gap
                new Payment { ReceiptNo = "REC-2026-009", AccountNo = "ACC-100109", TotalAmount = 2950.00m, AllocatedAmount = 2950.00m, TransactionDateTime = new DateTime(2026, 6, 28, 17, 00, 0), PaymentDateTime = new DateTime(2026, 6, 28, 17, 00, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 27 Days Gap

                // Late (> 28 Days Gap)
                new Payment { ReceiptNo = "REC-2026-010", AccountNo = "ACC-100110", TotalAmount = 89000.00m, AllocatedAmount = 89000.00m, TransactionDateTime = new DateTime(2026, 7, 6, 11, 15, 0), PaymentDateTime = new DateTime(2026, 7, 6, 11, 15, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" } // 35 Days Gap
            };

            await context.Bills.AddRangeAsync(bills);
            await context.Payments.AddRangeAsync(payments);
            await context.SaveChangesAsync();
        }
    }
}
