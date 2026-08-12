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

            // Fixed pool of 10 customers across 3 distinct billing cycles (CYC-01, CYC-02, CYC-03)
            var bills = new List<Bill>();
            var payments = new List<Payment>();

            // --- CYC-01 (June 1, 2026): Early-heavy distribution (40% 1st, 30% 2nd, 10% 3rd, 10% 4th, 10% Late) ---
            bills.AddRange(new[]
            {
                new Bill { BillId = "BILL-01-001", AccountNo = "ACC-100101", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 4500.00m, RoBillValue = 4500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-002", AccountNo = "ACC-100102", PackageId = "COM-C1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 12800.50m, RoBillValue = 12800.50m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-003", AccountNo = "ACC-100103", PackageId = "DOM-R2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-NEG-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 6200.00m, RoBillValue = 6200.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-004", AccountNo = "ACC-100104", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-KAL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 3850.75m, RoBillValue = 3850.75m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-005", AccountNo = "ACC-100105", PackageId = "IND-I1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-03", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 45900.00m, RoBillValue = 45900.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-006", AccountNo = "ACC-100106", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-MOR-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 5120.00m, RoBillValue = 5120.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-007", AccountNo = "ACC-100107", PackageId = "COM-C2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 28400.00m, RoBillValue = 28400.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-008", AccountNo = "ACC-100108", PackageId = "DOM-R2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-NEG-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 7400.25m, RoBillValue = 7400.25m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-009", AccountNo = "ACC-100109", PackageId = "DOM-R1", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-KAL-02", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 2950.00m, RoBillValue = 2950.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) },
                new Bill { BillId = "BILL-01-010", AccountNo = "ACC-100110", PackageId = "IND-I2", BillingCycleCode = "CYC-01", BillStatus = "PAID", BatchId = "BATCH-0626", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 6, 1), MachineBillValue = 89000.00m, RoBillValue = 89000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 6, 1) }
            });

            payments.AddRange(new[]
            {
                new Payment { ReceiptNo = "REC-01-001", AccountNo = "ACC-100101", TotalAmount = 4500.00m, AllocatedAmount = 4500.00m, TransactionDateTime = new DateTime(2026, 6, 4, 10, 15, 0), PaymentDateTime = new DateTime(2026, 6, 4, 10, 15, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 3 Days (1st Wk)
                new Payment { ReceiptNo = "REC-01-002", AccountNo = "ACC-100102", TotalAmount = 12800.50m, AllocatedAmount = 12800.50m, TransactionDateTime = new DateTime(2026, 6, 6, 14, 30, 0), PaymentDateTime = new DateTime(2026, 6, 6, 14, 30, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 5 Days (1st Wk)
                new Payment { ReceiptNo = "REC-01-003", AccountNo = "ACC-100103", TotalAmount = 6200.00m, AllocatedAmount = 6200.00m, TransactionDateTime = new DateTime(2026, 6, 7, 09, 00, 0), PaymentDateTime = new DateTime(2026, 6, 7, 09, 00, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 6 Days (1st Wk)
                new Payment { ReceiptNo = "REC-01-004", AccountNo = "ACC-100104", TotalAmount = 3850.75m, AllocatedAmount = 3850.75m, TransactionDateTime = new DateTime(2026, 6, 7, 11, 45, 0), PaymentDateTime = new DateTime(2026, 6, 7, 11, 45, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 6 Days (1st Wk)
                new Payment { ReceiptNo = "REC-01-005", AccountNo = "ACC-100105", TotalAmount = 45900.00m, AllocatedAmount = 45900.00m, TransactionDateTime = new DateTime(2026, 6, 10, 16, 20, 0), PaymentDateTime = new DateTime(2026, 6, 10, 16, 20, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" }, // 9 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-01-006", AccountNo = "ACC-100106", TotalAmount = 5120.00m, AllocatedAmount = 5120.00m, TransactionDateTime = new DateTime(2026, 6, 12, 13, 10, 0), PaymentDateTime = new DateTime(2026, 6, 12, 13, 10, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 11 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-01-007", AccountNo = "ACC-100107", TotalAmount = 28400.00m, AllocatedAmount = 28400.00m, TransactionDateTime = new DateTime(2026, 6, 14, 15, 00, 0), PaymentDateTime = new DateTime(2026, 6, 14, 15, 00, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 13 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-01-008", AccountNo = "ACC-100108", TotalAmount = 7400.25m, AllocatedAmount = 7400.25m, TransactionDateTime = new DateTime(2026, 6, 18, 09, 30, 0), PaymentDateTime = new DateTime(2026, 6, 18, 09, 30, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 17 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-01-009", AccountNo = "ACC-100109", TotalAmount = 2950.00m, AllocatedAmount = 2950.00m, TransactionDateTime = new DateTime(2026, 6, 25, 17, 00, 0), PaymentDateTime = new DateTime(2026, 6, 25, 17, 00, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 24 Days (4th Wk)
                new Payment { ReceiptNo = "REC-01-010", AccountNo = "ACC-100110", TotalAmount = 89000.00m, AllocatedAmount = 89000.00m, TransactionDateTime = new DateTime(2026, 7, 6, 11, 15, 0), PaymentDateTime = new DateTime(2026, 7, 6, 11, 15, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" } // 35 Days (Late)
            });

            // --- CYC-02 (July 10, 2026): Mid-heavy distribution (10% 1st, 20% 2nd, 40% 3rd, 20% 4th, 10% Late) ---
            bills.AddRange(new[]
            {
                new Bill { BillId = "BILL-02-001", AccountNo = "ACC-100101", PackageId = "DOM-R1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 4600.00m, RoBillValue = 4600.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-002", AccountNo = "ACC-100102", PackageId = "COM-C1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 13100.00m, RoBillValue = 13100.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-003", AccountNo = "ACC-100103", PackageId = "DOM-R2", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-NEG-01", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 6400.00m, RoBillValue = 6400.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-004", AccountNo = "ACC-100104", PackageId = "DOM-R1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-KAL-01", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 3900.00m, RoBillValue = 3900.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-005", AccountNo = "ACC-100105", PackageId = "IND-I1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-COL-03", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 47500.00m, RoBillValue = 47500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-006", AccountNo = "ACC-100106", PackageId = "DOM-R1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-MOR-01", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 5300.00m, RoBillValue = 5300.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-007", AccountNo = "ACC-100107", PackageId = "COM-C2", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 29000.00m, RoBillValue = 29000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-008", AccountNo = "ACC-100108", PackageId = "DOM-R2", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-NEG-02", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 7600.00m, RoBillValue = 7600.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-009", AccountNo = "ACC-100109", PackageId = "DOM-R1", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-KAL-02", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 3100.00m, RoBillValue = 3100.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) },
                new Bill { BillId = "BILL-02-010", AccountNo = "ACC-100110", PackageId = "IND-I2", BillingCycleCode = "CYC-02", BillStatus = "PAID", BatchId = "BATCH-0726", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 7, 10), MachineBillValue = 91000.00m, RoBillValue = 91000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 7, 10) }
            });

            payments.AddRange(new[]
            {
                new Payment { ReceiptNo = "REC-02-001", AccountNo = "ACC-100101", TotalAmount = 4600.00m, AllocatedAmount = 4600.00m, TransactionDateTime = new DateTime(2026, 7, 14, 11, 00, 0), PaymentDateTime = new DateTime(2026, 7, 14, 11, 00, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 4 Days (1st Wk)
                new Payment { ReceiptNo = "REC-02-002", AccountNo = "ACC-100102", TotalAmount = 13100.00m, AllocatedAmount = 13100.00m, TransactionDateTime = new DateTime(2026, 7, 19, 14, 00, 0), PaymentDateTime = new DateTime(2026, 7, 19, 14, 00, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 9 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-02-003", AccountNo = "ACC-100103", TotalAmount = 6400.00m, AllocatedAmount = 6400.00m, TransactionDateTime = new DateTime(2026, 7, 21, 10, 30, 0), PaymentDateTime = new DateTime(2026, 7, 21, 10, 30, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 11 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-02-004", AccountNo = "ACC-100104", TotalAmount = 3900.00m, AllocatedAmount = 3900.00m, TransactionDateTime = new DateTime(2026, 7, 25, 09, 15, 0), PaymentDateTime = new DateTime(2026, 7, 25, 09, 15, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 15 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-02-005", AccountNo = "ACC-100105", TotalAmount = 47500.00m, AllocatedAmount = 47500.00m, TransactionDateTime = new DateTime(2026, 7, 26, 15, 45, 0), PaymentDateTime = new DateTime(2026, 7, 26, 15, 45, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" }, // 16 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-02-006", AccountNo = "ACC-100106", TotalAmount = 5300.00m, AllocatedAmount = 5300.00m, TransactionDateTime = new DateTime(2026, 7, 28, 12, 00, 0), PaymentDateTime = new DateTime(2026, 7, 28, 12, 00, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 18 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-02-007", AccountNo = "ACC-100107", TotalAmount = 29000.00m, AllocatedAmount = 29000.00m, TransactionDateTime = new DateTime(2026, 7, 30, 16, 30, 0), PaymentDateTime = new DateTime(2026, 7, 30, 16, 30, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 20 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-02-008", AccountNo = "ACC-100108", TotalAmount = 7600.00m, AllocatedAmount = 7600.00m, TransactionDateTime = new DateTime(2026, 8, 2, 10, 00, 0), PaymentDateTime = new DateTime(2026, 8, 2, 10, 00, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 23 Days (4th Wk)
                new Payment { ReceiptNo = "REC-02-009", AccountNo = "ACC-100109", TotalAmount = 3100.00m, AllocatedAmount = 3100.00m, TransactionDateTime = new DateTime(2026, 8, 5, 14, 20, 0), PaymentDateTime = new DateTime(2026, 8, 5, 14, 20, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 26 Days (4th Wk)
                new Payment { ReceiptNo = "REC-02-010", AccountNo = "ACC-100110", TotalAmount = 91000.00m, AllocatedAmount = 91000.00m, TransactionDateTime = new DateTime(2026, 8, 14, 11, 45, 0), PaymentDateTime = new DateTime(2026, 8, 14, 11, 45, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" } // 35 Days (Late)
            });

            // --- CYC-03 (August 15, 2026): Late-heavy distribution (20% 1st, 10% 2nd, 20% 3rd, 20% 4th, 30% Late) ---
            bills.AddRange(new[]
            {
                new Bill { BillId = "BILL-03-001", AccountNo = "ACC-100101", PackageId = "DOM-R1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 4700.00m, RoBillValue = 4700.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-002", AccountNo = "ACC-100102", PackageId = "COM-C1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 13500.00m, RoBillValue = 13500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-003", AccountNo = "ACC-100103", PackageId = "DOM-R2", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-NEG-01", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 6500.00m, RoBillValue = 6500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-004", AccountNo = "ACC-100104", PackageId = "DOM-R1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-KAL-01", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 4000.00m, RoBillValue = 4000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-005", AccountNo = "ACC-100105", PackageId = "IND-I1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-COL-03", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 49000.00m, RoBillValue = 49000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-006", AccountNo = "ACC-100106", PackageId = "DOM-R1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-MOR-01", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 5400.00m, RoBillValue = 5400.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-007", AccountNo = "ACC-100107", PackageId = "COM-C2", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-COL-02", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 29500.00m, RoBillValue = 29500.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-008", AccountNo = "ACC-100108", PackageId = "DOM-R2", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-NEG-02", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 7800.00m, RoBillValue = 7800.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-009", AccountNo = "ACC-100109", PackageId = "DOM-R1", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-KAL-02", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 3200.00m, RoBillValue = 3200.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) },
                new Bill { BillId = "BILL-03-010", AccountNo = "ACC-100110", PackageId = "IND-I2", BillingCycleCode = "CYC-03", BillStatus = "PAID", BatchId = "BATCH-0826", AssignedRoCode = "RO-COL-01", EnteredDate = new DateTime(2026, 8, 15), MachineBillValue = 93000.00m, RoBillValue = 93000.00m, AccountBalance = 0.00m, PrintedBy = "SYSTEM", PrintedDate = new DateTime(2026, 8, 15) }
            });

            payments.AddRange(new[]
            {
                new Payment { ReceiptNo = "REC-03-001", AccountNo = "ACC-100101", TotalAmount = 4700.00m, AllocatedAmount = 4700.00m, TransactionDateTime = new DateTime(2026, 8, 18, 10, 30, 0), PaymentDateTime = new DateTime(2026, 8, 18, 10, 30, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 3 Days (1st Wk)
                new Payment { ReceiptNo = "REC-03-002", AccountNo = "ACC-100102", TotalAmount = 13500.00m, AllocatedAmount = 13500.00m, TransactionDateTime = new DateTime(2026, 8, 20, 15, 10, 0), PaymentDateTime = new DateTime(2026, 8, 20, 15, 10, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 5 Days (1st Wk)
                new Payment { ReceiptNo = "REC-03-003", AccountNo = "ACC-100103", TotalAmount = 6500.00m, AllocatedAmount = 6500.00m, TransactionDateTime = new DateTime(2026, 8, 25, 09, 45, 0), PaymentDateTime = new DateTime(2026, 8, 25, 09, 45, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 10 Days (2nd Wk)
                new Payment { ReceiptNo = "REC-03-004", AccountNo = "ACC-100104", TotalAmount = 4000.00m, AllocatedAmount = 4000.00m, TransactionDateTime = new DateTime(2026, 9, 1, 11, 20, 0), PaymentDateTime = new DateTime(2026, 9, 1, 11, 20, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 17 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-03-005", AccountNo = "ACC-100105", TotalAmount = 49000.00m, AllocatedAmount = 49000.00m, TransactionDateTime = new DateTime(2026, 9, 3, 16, 00, 0), PaymentDateTime = new DateTime(2026, 9, 3, 16, 00, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" }, // 19 Days (3rd Wk)
                new Payment { ReceiptNo = "REC-03-006", AccountNo = "ACC-100106", TotalAmount = 5400.00m, AllocatedAmount = 5400.00m, TransactionDateTime = new DateTime(2026, 9, 7, 14, 15, 0), PaymentDateTime = new DateTime(2026, 9, 7, 14, 15, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 23 Days (4th Wk)
                new Payment { ReceiptNo = "REC-03-007", AccountNo = "ACC-100107", TotalAmount = 29500.00m, AllocatedAmount = 29500.00m, TransactionDateTime = new DateTime(2026, 9, 10, 13, 30, 0), PaymentDateTime = new DateTime(2026, 9, 10, 13, 30, 0), CollectionPointId = 103, PaymentMethodCombination = 2, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "COUNTER", SmsStatus = "DELIVERED" }, // 26 Days (4th Wk)
                new Payment { ReceiptNo = "REC-03-008", AccountNo = "ACC-100108", TotalAmount = 7800.00m, AllocatedAmount = 7800.00m, TransactionDateTime = new DateTime(2026, 9, 16, 10, 45, 0), PaymentDateTime = new DateTime(2026, 9, 16, 10, 45, 0), CollectionPointId = 101, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "ONLINE", SmsStatus = "DELIVERED" }, // 32 Days (Late)
                new Payment { ReceiptNo = "REC-03-009", AccountNo = "ACC-100109", TotalAmount = 3200.00m, AllocatedAmount = 3200.00m, TransactionDateTime = new DateTime(2026, 9, 20, 16, 15, 0), PaymentDateTime = new DateTime(2026, 9, 20, 16, 15, 0), CollectionPointId = 102, PaymentMethodCombination = 1, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "KIOSK", SmsStatus = "DELIVERED" }, // 36 Days (Late)
                new Payment { ReceiptNo = "REC-03-010", AccountNo = "ACC-100110", TotalAmount = 93000.00m, AllocatedAmount = 93000.00m, TransactionDateTime = new DateTime(2026, 9, 24, 11, 00, 0), PaymentDateTime = new DateTime(2026, 9, 24, 11, 00, 0), CollectionPointId = 104, PaymentMethodCombination = 3, PaymentTypeCombination = 1, Status = "SUCCESS", UserId = "BANK_TRANSFER", SmsStatus = "DELIVERED" } // 40 Days (Late)
            });

            await context.Bills.AddRangeAsync(bills);
            await context.Payments.AddRangeAsync(payments);
            await context.SaveChangesAsync();
        }
    }
}
