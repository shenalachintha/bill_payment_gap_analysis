using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using LECO.Analytics.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace LECO.Analytics.Application.Services
{
    public class ReportService : IReportService
    {
        private readonly ILecoDbContext _context;
        private readonly IPaymentGapCategoryService _categoryService;
        private readonly ICustomerService _customerService;

        public ReportService(ILecoDbContext context, IPaymentGapCategoryService categoryService, ICustomerService customerService)
        {
            _context = context;
            _categoryService = categoryService;
            _customerService = customerService;
        }

        public async Task<ReportSummaryDto> GetSummaryAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null, string? billingCycle = null)
        {
            var transactions = await GetTransactionRowsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);

            var totalTransactions = transactions.Count;
            var totalCustomers = transactions.Select(x => x.AccountNo).Distinct().Count();
            var totalRevenue = transactions.Sum(x => x.PaymentAmount);
            var averageGap = totalTransactions > 0 ? transactions.Average(x => x.GapDays) : 0;
            var lateCount = totalTransactions > 0 ? transactions.Count(x => string.Equals(x.Category, "Late", StringComparison.OrdinalIgnoreCase)) : 0;
            var latePercentage = totalTransactions > 0 ? Math.Round((double)lateCount / totalTransactions * 100, 2) : 0;

            var categoryDistribution = transactions
                .GroupBy(x => x.Category)
                .Select(group => new WeeklySummaryDto
                {
                    Category = group.Key,
                    CustomerCount = group.Select(x => x.AccountNo).Distinct().Count(),
                    Percentage = totalCustomers > 0 ? Math.Round((double)group.Select(x => x.AccountNo).Distinct().Count() / totalCustomers * 100, 2) : 0,
                    TotalRevenue = group.Sum(x => x.PaymentAmount),
                    AverageGapDays = group.Any() ? Math.Round(group.Average(x => x.GapDays), 2) : 0
                })
                .OrderBy(x => GetCategoryOrder(x.Category))
                .ToList();

            return new ReportSummaryDto
            {
                GeneratedAt = DateTime.UtcNow,
                TotalCustomers = totalCustomers,
                TotalTransactions = totalTransactions,
                TotalRevenue = totalRevenue,
                AveragePaymentGap = Math.Round(averageGap, 2),
                LatePaymentPercentage = latePercentage,
                CategoryDistribution = categoryDistribution
            };
        }

        public async Task<IEnumerable<ReportTransactionDto>> GetTransactionsAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null, string? billingCycle = null)
        {
            return await GetTransactionRowsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);
        }

        public async Task<CustomerProfileDto?> GetCustomerReportAsync(string accountNo)
        {
            return await _customerService.GetCustomerByAccountNoAsync(accountNo);
        }

        private async Task<List<ReportTransactionDto>> GetTransactionRowsAsync(DateTime? startDate, DateTime? endDate, string? category, string? paymentStatus, decimal? minAmount, decimal? maxAmount, string? billingCycle)
        {
            var allRows = await (
                from p in _context.Payments.AsNoTracking()
                join b in _context.Bills.AsNoTracking() on p.AccountNo equals b.AccountNo
                select new
                {
                    b.BillId,
                    b.BillingCycleCode,
                    p.ReceiptNo,
                    p.AccountNo,
                    BillDate = b.EnteredDate,
                    PaymentDate = p.TransactionDateTime,
                    BillAmount = b.RoBillValue > 0 ? b.RoBillValue : b.MachineBillValue,
                    PaymentAmount = p.TotalAmount,
                    BillStatus = b.BillStatus,
                    PaymentStatus = p.Status
                }
            ).ToListAsync();

            var billsByAccount = allRows
                .GroupBy(x => x.AccountNo)
                .ToDictionary(
                    g => g.Key,
                    g => g.Select(x => x.BillDate).Distinct().OrderBy(d => d).ToList()
                );

            var deduplicatedRows = allRows
                .GroupBy(x => x.ReceiptNo)
                .Select(receiptGroup =>
                {
                    var first = receiptGroup.First();
                    var accountBills = billsByAccount[first.AccountNo];
                    var payDate = first.PaymentDate.Date;

                    for (int i = 0; i < accountBills.Count; i++)
                    {
                        var billDate = accountBills[i].Date;
                        if (billDate > payDate) break;

                        bool withinWindow = (i + 1 < accountBills.Count)
                            ? payDate < accountBills[i + 1].Date
                            : true;

                        if (withinWindow)
                        {
                            return receiptGroup.FirstOrDefault(x => x.BillDate.Date == billDate);
                        }
                    }
                    return null;
                })
                .Where(x => x != null)
                .Select(x => x!)
                .ToList();

            // Apply billingCycle filter AFTER window matching
            if (!string.IsNullOrWhiteSpace(billingCycle))
            {
                deduplicatedRows = deduplicatedRows.Where(x => string.Equals(x.BillingCycleCode, billingCycle.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var mapped = deduplicatedRows.Select(row =>
            {
                var gapDays = _categoryService.CalculateGapDays(row.BillDate, row.PaymentDate);
                var categoryName = _categoryService.GetCategoryDisplayName(gapDays);

                return new ReportTransactionDto
                {
                    BillId = row.BillId,
                    ReceiptNo = row.ReceiptNo,
                    AccountNo = row.AccountNo,
                    BillDate = row.BillDate,
                    PaymentDate = row.PaymentDate,
                    GapDays = gapDays,
                    Category = categoryName,
                    BillAmount = row.BillAmount,
                    PaymentAmount = row.PaymentAmount,
                    BillStatus = row.BillStatus,
                    PaymentStatus = row.PaymentStatus
                };
            });

            if (startDate.HasValue)
            {
                var start = startDate.Value.Date;
                mapped = mapped.Where(x => x.PaymentDate.Date >= start);
            }

            if (endDate.HasValue)
            {
                var end = endDate.Value.Date;
                mapped = mapped.Where(x => x.PaymentDate.Date <= end);
            }

            if (minAmount.HasValue)
            {
                mapped = mapped.Where(x => x.PaymentAmount >= minAmount.Value);
            }

            if (maxAmount.HasValue)
            {
                mapped = mapped.Where(x => x.PaymentAmount <= maxAmount.Value);
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                if (_categoryService.TryParseCategory(category, out var parsedCategory))
                {
                    var displayName = _categoryService.GetCategoryDisplayName(parsedCategory);
                    mapped = mapped.Where(x => string.Equals(x.Category, displayName, StringComparison.OrdinalIgnoreCase));
                }
                else
                {
                    mapped = mapped.Where(x => string.Equals(x.Category, category.Trim(), StringComparison.OrdinalIgnoreCase));
                }
            }

            if (!string.IsNullOrWhiteSpace(paymentStatus))
            {
                var normalizedStatus = NormalizePaymentStatus(paymentStatus);
                mapped = mapped.Where(x => string.Equals(NormalizePaymentStatus(x.PaymentStatus), normalizedStatus, StringComparison.OrdinalIgnoreCase));
            }

            return mapped.OrderByDescending(x => x.PaymentDate).ToList();
        }

        private static int GetCategoryOrder(string category)
        {
            return category.Trim().ToLowerInvariant() switch
            {
                "1st week" => 1,
                "2nd week" => 2,
                "3rd week" => 3,
                "4th week" => 4,
                "late" => 5,
                _ => 6
            };
        }

        private static string NormalizePaymentStatus(string status)
        {
            if (string.IsNullOrWhiteSpace(status))
            {
                return string.Empty;
            }

            var trimmed = status.Trim().ToLowerInvariant();

            if (trimmed == "paid" || trimmed == "success" || trimmed == "completed")
            {
                return "SUCCESS";
            }

            if (trimmed == "pending" || trimmed == "processing")
            {
                return "PENDING";
            }

            if (trimmed == "failed" || trimmed == "cancelled" || trimmed == "rejected")
            {
                return "FAILED";
            }

            return status.Trim().ToUpperInvariant();
        }
    }
}