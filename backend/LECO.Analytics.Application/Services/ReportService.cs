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

        public async Task<ReportSummaryDto> GetSummaryAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null)
        {
            var transactions = await GetTransactionRowsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount);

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

        public async Task<IEnumerable<ReportTransactionDto>> GetTransactionsAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null)
        {
            return await GetTransactionRowsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount);
        }

        public async Task<CustomerProfileDto?> GetCustomerReportAsync(string accountNo)
        {
            return await _customerService.GetCustomerByAccountNoAsync(accountNo);
        }

        private async Task<List<ReportTransactionDto>> GetTransactionRowsAsync(DateTime? startDate, DateTime? endDate, string? category, string? paymentStatus, decimal? minAmount, decimal? maxAmount)
        {
            var query = from p in _context.Payments.AsNoTracking()
                        join b in _context.Bills.AsNoTracking() on p.AccountNo equals b.AccountNo
                        select new
                        {
                            b.BillId,
                            p.ReceiptNo,
                            p.AccountNo,
                            BillDate = b.EnteredDate,
                            PaymentDate = p.TransactionDateTime,
                            BillAmount = b.RoBillValue > 0 ? b.RoBillValue : b.MachineBillValue,
                            PaymentAmount = p.TotalAmount,
                            BillStatus = b.BillStatus,
                            PaymentStatus = p.Status
                        };

            if (startDate.HasValue)
            {
                var start = startDate.Value.Date;
                query = query.Where(x => x.PaymentDate >= start);
            }

            if (endDate.HasValue)
            {
                var end = endDate.Value.Date.AddDays(1).AddTicks(-1);
                query = query.Where(x => x.PaymentDate <= end);
            }

            if (minAmount.HasValue)
            {
                query = query.Where(x => x.PaymentAmount >= minAmount.Value);
            }

            if (maxAmount.HasValue)
            {
                query = query.Where(x => x.PaymentAmount <= maxAmount.Value);
            }

            var rows = await query.ToListAsync();

            var mapped = rows.Select(row =>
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

            return mapped
                .OrderByDescending(x => x.PaymentDate)
                .ToList();
        }

        private static int GetCategoryOrder(string category)
        {
            return category switch
            {
                "1st Week" => 1,
                "2nd Week" => 2,
                "3rd Week" => 3,
                "4th Week" => 4,
                "Late" => 5,
                _ => 99
            };
        }

        private static string NormalizePaymentStatus(string? status)
        {
            var clean = (status ?? string.Empty).Trim().ToLowerInvariant();

            return clean switch
            {
                "paid" or "success" or "successful" or "completed" => "paid",
                "pending" or "inprogress" or "in progress" or "processing" => "pending",
                "failed" or "fail" or "error" or "declined" => "failed",
                _ => clean
            };
        }
    }
}