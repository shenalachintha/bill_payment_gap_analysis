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
    public class DashboardService : IDashboardService
    {
        private readonly ILecoDbContext _context;
        private readonly IPaymentGapCategoryService _categoryService;

        public DashboardService(ILecoDbContext context, IPaymentGapCategoryService categoryService)
        {
            _context = context;
            _categoryService = categoryService;
        }

        private class FifoMatchedRow
        {
            public string BillId { get; set; } = string.Empty;
            public string BillingCycleCode { get; set; } = string.Empty;
            public string ReceiptNo { get; set; } = string.Empty;
            public string AccountNo { get; set; } = string.Empty;
            public DateTime BillDate { get; set; }
            public DateTime PaymentDate { get; set; }
            public decimal BillAmount { get; set; }
            public decimal PaymentAmount { get; set; }
            public string BillStatus { get; set; } = string.Empty;
            public string PaymentStatus { get; set; } = string.Empty;
        }

        private async Task<List<FifoMatchedRow>> GetFifoMatchedRowsAsync()
        {
            var bills = await _context.Bills.AsNoTracking().ToListAsync();
            var payments = await _context.Payments.AsNoTracking().ToListAsync();

            var billsByAccount = bills
                .GroupBy(b => b.AccountNo)
                .ToDictionary(
                    g => g.Key,
                    g => g.OrderBy(b => b.EnteredDate).ToList()
                );

            var paymentsByAccount = payments
                .GroupBy(p => p.AccountNo)
                .ToDictionary(
                    g => g.Key,
                    g => g.OrderBy(p => p.TransactionDateTime).ToList()
                );

            var matchedRows = new List<FifoMatchedRow>();

            foreach (var (accountNo, accountPayments) in paymentsByAccount)
            {
                if (!billsByAccount.TryGetValue(accountNo, out var accountBills) || !accountBills.Any())
                {
                    continue;
                }

                for (int i = 0; i < accountPayments.Count; i++)
                {
                    var p = accountPayments[i];
                    var b = (i < accountBills.Count) ? accountBills[i] : accountBills.Last();

                    matchedRows.Add(new FifoMatchedRow
                    {
                        BillId = b.BillId,
                        BillingCycleCode = b.BillingCycleCode,
                        ReceiptNo = p.ReceiptNo,
                        AccountNo = p.AccountNo,
                        BillDate = b.EnteredDate,
                        PaymentDate = p.TransactionDateTime,
                        BillAmount = b.RoBillValue > 0 ? b.RoBillValue : b.MachineBillValue,
                        PaymentAmount = p.TotalAmount,
                        BillStatus = b.BillStatus,
                        PaymentStatus = p.Status
                    });
                }
            }

            return matchedRows;
        }

        public async Task<IEnumerable<string>> GetBillingCyclesAsync()
        {
            var cycles = await _context.Bills
                .AsNoTracking()
                .Where(b => !string.IsNullOrEmpty(b.BillingCycleCode))
                .Select(b => b.BillingCycleCode)
                .Distinct()
                .OrderBy(c => c)
                .ToListAsync();

            return cycles;
        }

        public async Task<DashboardMetricDto> GetDashboardMetricsAsync(string? billingCycle = null)
        {
            var matched = await GetFifoMatchedRowsAsync();

            if (!string.IsNullOrWhiteSpace(billingCycle))
            {
                matched = matched.Where(x => string.Equals(x.BillingCycleCode, billingCycle.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var totalBillsCount = string.IsNullOrWhiteSpace(billingCycle)
                ? await _context.Bills.AsNoTracking().CountAsync()
                : await _context.Bills.AsNoTracking().Where(b => b.BillingCycleCode == billingCycle.Trim()).CountAsync();

            var totalPaymentsCount = matched.Count;
            var totalRevenue = matched.Sum(x => x.PaymentAmount);

            if (!matched.Any())
            {
                return new DashboardMetricDto
                {
                    TotalBills = totalBillsCount,
                    TotalPayments = 0,
                    TotalRevenue = 0m,
                    AveragePaymentGap = 0,
                    LatePaymentPercentage = 0
                };
            }

            var gapList = matched
                .Select(t => _categoryService.CalculateGapDays(t.BillDate, t.PaymentDate))
                .ToList();

            var averageGap = gapList.Average();
            var lateCount = gapList.Count(gap => _categoryService.GetCategory(gap) == PaymentCategory.Late);
            var latePercentage = Math.Round(((double)lateCount / gapList.Count) * 100, 2);

            return new DashboardMetricDto
            {
                TotalBills = totalBillsCount,
                TotalPayments = totalPaymentsCount,
                TotalRevenue = totalRevenue,
                AveragePaymentGap = Math.Round(averageGap, 2),
                LatePaymentPercentage = latePercentage
            };
        }

        public async Task<IEnumerable<WeeklySummaryDto>> GetWeeklySummaryAsync(string? billingCycle = null)
        {
            var matched = await GetFifoMatchedRowsAsync();

            if (!string.IsNullOrWhiteSpace(billingCycle))
            {
                matched = matched.Where(x => string.Equals(x.BillingCycleCode, billingCycle.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var mappedData = matched.Select(d => new
            {
                d.AccountNo,
                GapDays = _categoryService.CalculateGapDays(d.BillDate, d.PaymentDate),
                d.PaymentAmount
            })
            .Select(d => new
            {
                d.AccountNo,
                d.GapDays,
                Category = _categoryService.GetCategory(d.GapDays),
                d.PaymentAmount
            }).ToList();

            var totalCount = mappedData.Count;
            var categories = new[]
            {
                PaymentCategory.FirstWeek,
                PaymentCategory.SecondWeek,
                PaymentCategory.ThirdWeek,
                PaymentCategory.FourthWeek,
                PaymentCategory.Late
            };

            var summaries = new List<WeeklySummaryDto>();

            foreach (var cat in categories)
            {
                var matchingItems = mappedData.Where(x => x.Category == cat).ToList();
                var customerCount = matchingItems.Select(x => x.AccountNo).Distinct().Count();
                var percentage = totalCount > 0 ? Math.Round(((double)customerCount / totalCount) * 100, 2) : 0;
                var revenue = matchingItems.Sum(x => x.PaymentAmount);
                var avgGap = matchingItems.Any() ? Math.Round(matchingItems.Average(x => x.GapDays), 2) : 0;

                summaries.Add(new WeeklySummaryDto
                {
                    Category = _categoryService.GetCategoryDisplayName(cat),
                    CustomerCount = customerCount,
                    Percentage = percentage,
                    TotalRevenue = revenue,
                    AverageGapDays = avgGap
                });
            }

            return summaries;
        }

        public async Task<IEnumerable<TransactionDto>> GetTransactionsAsync(string? category = null, string? billingCycle = null)
        {
            var matched = await GetFifoMatchedRowsAsync();

            if (!string.IsNullOrWhiteSpace(billingCycle))
            {
                matched = matched.Where(x => string.Equals(x.BillingCycleCode, billingCycle.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
            }

            var result = matched.Select(t =>
            {
                var gapDays = _categoryService.CalculateGapDays(t.BillDate, t.PaymentDate);
                var categoryEnum = _categoryService.GetCategory(gapDays);
                var categoryName = _categoryService.GetCategoryDisplayName(categoryEnum);

                return new TransactionDto
                {
                    BillId = t.BillId,
                    AccountNo = t.AccountNo,
                    BillDate = t.BillDate,
                    PaymentDate = t.PaymentDate,
                    GapDays = gapDays,
                    Category = categoryName,
                    BillAmount = t.BillAmount,
                    PaymentAmount = t.PaymentAmount,
                    BillStatus = t.BillStatus,
                    PaymentStatus = t.PaymentStatus
                };
            })
            .OrderByDescending(x => x.PaymentDate)
            .ToList();

            if (!string.IsNullOrWhiteSpace(category))
            {
                if (_categoryService.TryParseCategory(category, out var targetEnum))
                {
                    var targetDisplayName = _categoryService.GetCategoryDisplayName(targetEnum);
                    result = result.Where(t => string.Equals(t.Category, targetDisplayName, StringComparison.OrdinalIgnoreCase)).ToList();
                }
                else
                {
                    result = result.Where(t => string.Equals(t.Category, category.Trim(), StringComparison.OrdinalIgnoreCase)).ToList();
                }
            }

            return result;
        }
    }
}

