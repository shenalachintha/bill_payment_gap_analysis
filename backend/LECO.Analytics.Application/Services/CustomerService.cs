using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace LECO.Analytics.Application.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly ILecoDbContext _context;
        private readonly IPaymentGapCategoryService _categoryService;

        public CustomerService(ILecoDbContext context, IPaymentGapCategoryService categoryService)
        {
            _context = context;
            _categoryService = categoryService;
        }

        public async Task<CustomerProfileDto?> GetCustomerByAccountNoAsync(string accountNo)
        {
            if (string.IsNullOrWhiteSpace(accountNo))
            {
                return null;
            }

            var cleanAccountNo = accountNo.Trim();

            // Fetch latest bill for account
            var latestBill = await _context.Bills.AsNoTracking()
                .Where(b => b.AccountNo == cleanAccountNo)
                .OrderByDescending(b => b.EnteredDate)
                .FirstOrDefaultAsync();

            // Fetch payments for account
            var payments = await _context.Payments.AsNoTracking()
                .Where(p => p.AccountNo == cleanAccountNo)
                .OrderByDescending(p => p.TransactionDateTime)
                .ToListAsync();

            if (latestBill == null && !payments.Any())
            {
                return null;
            }

            var paymentHistory = new List<TransactionDto>();
            foreach (var payment in payments)
            {
                var billForPayment = await _context.Bills.AsNoTracking()
                    .Where(b => b.AccountNo == cleanAccountNo && b.EnteredDate <= payment.TransactionDateTime)
                    .OrderByDescending(b => b.EnteredDate)
                    .FirstOrDefaultAsync() ?? latestBill;

                var billDate = billForPayment?.EnteredDate ?? payment.TransactionDateTime;
                var gapDays = _categoryService.CalculateGapDays(billDate, payment.TransactionDateTime);
                var categoryEnum = _categoryService.GetCategory(gapDays);
                var categoryName = _categoryService.GetCategoryDisplayName(categoryEnum);

                paymentHistory.Add(new TransactionDto
                {
                    BillId = billForPayment?.BillId ?? "N/A",
                    AccountNo = cleanAccountNo,
                    BillDate = billDate,
                    PaymentDate = payment.TransactionDateTime,
                    GapDays = gapDays,
                    Category = categoryName,
                    BillAmount = billForPayment != null ? (billForPayment.RoBillValue > 0 ? billForPayment.RoBillValue : billForPayment.MachineBillValue) : payment.TotalAmount,
                    PaymentAmount = payment.TotalAmount,
                    BillStatus = billForPayment?.BillStatus ?? "N/A",
                    PaymentStatus = payment.Status
                });
            }

            var totalPaidAmount = payments.Sum(p => p.TotalAmount);
            var averageGapDays = paymentHistory.Any() ? Math.Round(paymentHistory.Average(p => p.GapDays), 2) : 0;
            var currentCategory = paymentHistory.FirstOrDefault()?.Category ?? "N/A";

            BillSummaryDto? currentBillDto = null;
            if (latestBill != null)
            {
                currentBillDto = new BillSummaryDto
                {
                    BillId = latestBill.BillId,
                    AccountNo = latestBill.AccountNo,
                    PackageId = latestBill.PackageId,
                    BillingCycleCode = latestBill.BillingCycleCode,
                    BillStatus = latestBill.BillStatus,
                    EnteredDate = latestBill.EnteredDate,
                    BillAmount = latestBill.RoBillValue > 0 ? latestBill.RoBillValue : latestBill.MachineBillValue,
                    AccountBalance = latestBill.AccountBalance
                };
            }

            return new CustomerProfileDto
            {
                AccountNo = cleanAccountNo,
                CurrentBill = currentBillDto,
                PaymentHistory = paymentHistory,
                TotalPaidAmount = totalPaidAmount,
                AverageGapDays = averageGapDays,
                CurrentCategory = currentCategory
            };
        }
    }
}
