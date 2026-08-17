using System;
using System.Linq;
using System.Threading.Tasks;
using LECO.Analytics.Application.Services;
using LECO.Analytics.Domain.Enums;
using LECO.Analytics.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace LECO.Analytics.Tests
{
    public class PaymentGapAnalyticsTests
    {
        private LecoDbContext GetInMemoryDbContext()
        {
            var options = new DbContextOptionsBuilder<LecoDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            return new LecoDbContext(options);
        }

        [Fact]
        public void CategoryClassificationService_CalculatesCorrectCategories()
        {
            var service = new PaymentGapCategoryService();

            var dateEntered = new DateTime(2026, 6, 1);

            Assert.Equal(PaymentCategory.FirstWeek, service.GetCategory(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 4))));  // 3 days
            Assert.Equal("1st Week", service.GetCategoryDisplayName(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 4))));

            Assert.Equal(PaymentCategory.SecondWeek, service.GetCategory(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 12)))); // 11 days
            Assert.Equal("2nd Week", service.GetCategoryDisplayName(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 12))));

            Assert.Equal(PaymentCategory.ThirdWeek, service.GetCategory(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 17))));  // 16 days
            Assert.Equal("3rd Week", service.GetCategoryDisplayName(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 17))));

            Assert.Equal(PaymentCategory.FourthWeek, service.GetCategory(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 24)))); // 23 days
            Assert.Equal("4th Week", service.GetCategoryDisplayName(service.CalculateGapDays(dateEntered, new DateTime(2026, 6, 24))));

            Assert.Equal(PaymentCategory.Late, service.GetCategory(service.CalculateGapDays(dateEntered, new DateTime(2026, 7, 6))));       // 35 days
            Assert.Equal("Late", service.GetCategoryDisplayName(service.CalculateGapDays(dateEntered, new DateTime(2026, 7, 6))));
        }

        [Fact]
        public async Task DashboardService_GetDashboardMetrics_ReturnsCorrectSeededMetrics()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var dashboardService = new DashboardService(context, categoryService);

            var metrics = await dashboardService.GetDashboardMetricsAsync();

            Assert.Equal(30, metrics.TotalBills);
            Assert.Equal(30, metrics.TotalPayments);
            Assert.True(metrics.TotalRevenue > 0);
        }

        [Fact]
        public async Task DashboardService_GetWeeklySummary_FiltersByBillingCycleAndShowsVaryingDistributions()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var dashboardService = new DashboardService(context, categoryService);

            // CYC-01 Summary (Early-heavy: 40% 1st Week)
            var cyc1Summaries = (await dashboardService.GetWeeklySummaryAsync("CYC-01")).ToList();
            Assert.Equal(5, cyc1Summaries.Count);
            var cyc1FirstWeek = cyc1Summaries.First(s => s.Category == "1st Week");
            Assert.Equal(4, cyc1FirstWeek.CustomerCount);
            Assert.Equal(40.0, cyc1FirstWeek.Percentage);

            // CYC-02 Summary (Mid-heavy: 40% 3rd Week)
            var cyc2Summaries = (await dashboardService.GetWeeklySummaryAsync("CYC-02")).ToList();
            Assert.Equal(5, cyc2Summaries.Count);
            var cyc2ThirdWeek = cyc2Summaries.First(s => s.Category == "3rd Week");
            Assert.Equal(4, cyc2ThirdWeek.CustomerCount);
            Assert.Equal(40.0, cyc2ThirdWeek.Percentage);

            // CYC-03 Summary (Late-heavy: 30% Late)
            var cyc3Summaries = (await dashboardService.GetWeeklySummaryAsync("CYC-03")).ToList();
            Assert.Equal(5, cyc3Summaries.Count);
            var cyc3Late = cyc3Summaries.First(s => s.Category == "Late");
            Assert.Equal(3, cyc3Late.CustomerCount);
            Assert.Equal(30.0, cyc3Late.Percentage);
        }

        [Fact]
        public async Task DashboardService_GetTransactions_FiltersByCategoryAndBillingCycle()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var dashboardService = new DashboardService(context, categoryService);

            var allTransactions = await dashboardService.GetTransactionsAsync(null);
            Assert.Equal(30, allTransactions.Count());

            var cyc1Transactions = (await dashboardService.GetTransactionsAsync(null, "CYC-01")).ToList();
            Assert.Equal(10, cyc1Transactions.Count);

            var cyc3LateTransactions = (await dashboardService.GetTransactionsAsync("Late", "CYC-03")).ToList();
            Assert.Equal(3, cyc3LateTransactions.Count);
        }

        [Fact]
        public async Task CustomerService_GetCustomerByAccountNo_ReturnsCustomerProfileWithMultiCycleHistory()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);

            var profile = await customerService.GetCustomerByAccountNoAsync("ACC-100101");

            Assert.NotNull(profile);
            Assert.Equal("ACC-100101", profile!.AccountNo);
            Assert.Equal(3, profile.PaymentHistory.Count);
        }

        [Fact]
        public async Task ReportService_GetSummary_RespectsBillingCycleFilter()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);
            var reportService = new ReportService(context, categoryService, customerService);

            var cyc1Summary = await reportService.GetSummaryAsync(billingCycle: "CYC-01");

            Assert.Equal(10, cyc1Summary.TotalTransactions);
            Assert.Equal(10, cyc1Summary.TotalCustomers);
            Assert.Equal(5, cyc1Summary.CategoryDistribution.Count);
        }

        [Fact]
        public void PdfChartGenerator_GeneratesValidSvgChartStrings()
        {
            var testData = new System.Collections.Generic.List<LECO.Analytics.Application.DTOs.WeeklySummaryDto>
            {
                new() { Category = "1st Week", CustomerCount = 4, Percentage = 40.0, TotalRevenue = 150000m, AverageGapDays = 3.5 },
                new() { Category = "2nd Week", CustomerCount = 3, Percentage = 30.0, TotalRevenue = 120000m, AverageGapDays = 10.2 },
                new() { Category = "3rd Week", CustomerCount = 2, Percentage = 20.0, TotalRevenue = 80000m,  AverageGapDays = 17.5 },
                new() { Category = "4th Week", CustomerCount = 1, Percentage = 10.0, TotalRevenue = 50000m,  AverageGapDays = 24.0 }
            };

            var pieSvg = LECO.Analytics.Application.Helpers.PdfChartGenerator.GeneratePieChartSvg(testData);
            Assert.Contains("<svg", pieSvg);
            Assert.Contains("Customers", pieSvg);
            Assert.Contains("1st Week", pieSvg);

            var barSvg = LECO.Analytics.Application.Helpers.PdfChartGenerator.GenerateRevenueBarChartSvg(testData);
            Assert.Contains("<svg", barSvg);
            Assert.Contains("Rs.", barSvg);

            var colSvg = LECO.Analytics.Application.Helpers.PdfChartGenerator.GenerateGapDaysColumnChartSvg(testData);
            Assert.Contains("<svg", colSvg);
            Assert.Contains("3.5d", colSvg);
        }
    }
}
