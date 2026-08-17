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

            // Bills must be ascending for the billing-window algorithm to work correctly.
            // Window for bill[i] = [ bill[i].Date, bill[i+1].Date )
            // Payments are ordered descending so the most recent payment determines CurrentCategory.
            var bills = await _context.Bills.AsNoTracking()
                .Where(b => b.AccountNo == cleanAccountNo)
                .OrderBy(b => b.EnteredDate)
                .ToListAsync();

            var payments = await _context.Payments.AsNoTracking()
                .Where(p => p.AccountNo == cleanAccountNo)
                .OrderBy(p => p.TransactionDateTime)
                .ToListAsync();

            if (!bills.Any() && !payments.Any())
            {
                return null;
            }

            var latestBill = bills.LastOrDefault();

            var paymentHistory = new List<TransactionDto>();
            for (int i = 0; i < payments.Count; i++)
            {
                var payment = payments[i];
                var billForPayment = (i < bills.Count) ? bills[i] : bills.LastOrDefault();

                if (billForPayment == null) continue;

                var billDate = billForPayment.EnteredDate;
                var gapDays = _categoryService.CalculateGapDays(billDate, payment.TransactionDateTime);
                var categoryEnum = _categoryService.GetCategory(gapDays);
                var categoryName = _categoryService.GetCategoryDisplayName(categoryEnum);

                paymentHistory.Add(new TransactionDto
                {
                    BillId = billForPayment.BillId,
                    AccountNo = cleanAccountNo,
                    BillDate = billDate,
                    PaymentDate = payment.TransactionDateTime,
                    GapDays = gapDays,
                    Category = categoryName,
                    BillAmount = billForPayment.RoBillValue > 0 ? billForPayment.RoBillValue : billForPayment.MachineBillValue,
                    PaymentAmount = payment.TotalAmount,
                    BillStatus = billForPayment.BillStatus,
                    PaymentStatus = payment.Status
                });
            }

            paymentHistory = paymentHistory.OrderByDescending(p => p.PaymentDate).ToList();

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
