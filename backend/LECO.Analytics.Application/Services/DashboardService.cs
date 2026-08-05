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

        public async Task<DashboardMetricDto> GetDashboardMetricsAsync()
        {
            var totalBillsCount = await _context.Bills.AsNoTracking().CountAsync();
            var totalPaymentsCount = await _context.Payments.AsNoTracking().CountAsync();
            var totalRevenue = await _context.Payments.AsNoTracking().SumAsync(p => (decimal?)p.TotalAmount) ?? 0m;

            var joinedTransactions = await (from p in _context.Payments.AsNoTracking()
                                            join b in _context.Bills.AsNoTracking() on p.AccountNo equals b.AccountNo
                                            select new
                                            {
                                                BillDate = b.EnteredDate,
                                                PaymentDate = p.TransactionDateTime
                                            }).ToListAsync();

            if (!joinedTransactions.Any())
            {
                return new DashboardMetricDto
                {
                    TotalBills = totalBillsCount,
                    TotalPayments = totalPaymentsCount,
                    TotalRevenue = totalRevenue,
                    AveragePaymentGap = 0,
                    LatePaymentPercentage = 0
                };
            }

            var gapList = joinedTransactions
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

        public async Task<IEnumerable<WeeklySummaryDto>> GetWeeklySummaryAsync()
        {
            var joinedData = await (from p in _context.Payments.AsNoTracking()
                                    join b in _context.Bills.AsNoTracking() on p.AccountNo equals b.AccountNo
                                    select new
                                    {
                                        p.AccountNo,
                                        BillDate = b.EnteredDate,
                                        PaymentDate = p.TransactionDateTime,
                                        PaymentAmount = p.TotalAmount
                                    }).ToListAsync();

            var mappedData = joinedData.Select(d => new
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

        public async Task<IEnumerable<TransactionDto>> GetTransactionsAsync(string? category = null)
        {
            var joinedTransactions = await (from p in _context.Payments.AsNoTracking()
                                            join b in _context.Bills.AsNoTracking() on p.AccountNo equals b.AccountNo
                                            orderby p.TransactionDateTime descending
                                            select new
                                            {
                                                b.BillId,
                                                p.AccountNo,
                                                BillDate = b.EnteredDate,
                                                PaymentDate = p.TransactionDateTime,
                                                BillAmount = b.RoBillValue > 0 ? b.RoBillValue : b.MachineBillValue,
                                                PaymentAmount = p.TotalAmount,
                                                BillStatus = b.BillStatus,
                                                PaymentStatus = p.Status
                                            }).ToListAsync();

            var result = joinedTransactions.Select(t =>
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
            }).ToList();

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
