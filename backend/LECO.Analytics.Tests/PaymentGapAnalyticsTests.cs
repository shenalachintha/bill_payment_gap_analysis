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

            Assert.Equal(10, metrics.TotalBills);
            Assert.Equal(10, metrics.TotalPayments);
            Assert.Equal(206121.50m, metrics.TotalRevenue);
            Assert.Equal(16.4, metrics.AveragePaymentGap);
            Assert.Equal(10.0, metrics.LatePaymentPercentage);
        }

        [Fact]
        public async Task DashboardService_GetWeeklySummary_ReturnsAllFiveCategoriesWithExpectedCounts()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var dashboardService = new DashboardService(context, categoryService);

            var summaries = (await dashboardService.GetWeeklySummaryAsync()).ToList();

            Assert.Equal(5, summaries.Count);

            var firstWeek = summaries.First(s => s.Category == "1st Week");
            Assert.Equal(2, firstWeek.CustomerCount);
            Assert.Equal(20.0, firstWeek.Percentage);

            var secondWeek = summaries.First(s => s.Category == "2nd Week");
            Assert.Equal(3, secondWeek.CustomerCount);
            Assert.Equal(30.0, secondWeek.Percentage);

            var thirdWeek = summaries.First(s => s.Category == "3rd Week");
            Assert.Equal(2, thirdWeek.CustomerCount);
            Assert.Equal(20.0, thirdWeek.Percentage);

            var fourthWeek = summaries.First(s => s.Category == "4th Week");
            Assert.Equal(2, fourthWeek.CustomerCount);
            Assert.Equal(20.0, fourthWeek.Percentage);

            var late = summaries.First(s => s.Category == "Late");
            Assert.Equal(1, late.CustomerCount);
            Assert.Equal(10.0, late.Percentage);
        }

        [Fact]
        public async Task DashboardService_GetTransactions_FiltersByCategoryCorrectly()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var dashboardService = new DashboardService(context, categoryService);

            var allTransactions = await dashboardService.GetTransactionsAsync(null);
            Assert.Equal(10, allTransactions.Count());

            var lateTransactions = (await dashboardService.GetTransactionsAsync("Late")).ToList();
            Assert.Single(lateTransactions);
            Assert.Equal("ACC-100110", lateTransactions[0].AccountNo);
            Assert.Equal(35, lateTransactions[0].GapDays);
        }

        [Fact]
        public async Task CustomerService_GetCustomerByAccountNo_ReturnsCustomerProfile()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);

            var profile = await customerService.GetCustomerByAccountNoAsync("ACC-100101");

            Assert.NotNull(profile);
            Assert.Equal("ACC-100101", profile.AccountNo);
            Assert.Equal("1st Week", profile.CurrentCategory);
            Assert.Equal(4500.00m, profile.TotalPaidAmount);
            Assert.Equal(3.0, profile.AverageGapDays);
            Assert.Single(profile.PaymentHistory);

            var nonExistent = await customerService.GetCustomerByAccountNoAsync("ACC-999999");
            Assert.Null(nonExistent);
        }

        [Fact]
        public async Task CustomerService_GetCustomerByAccountNo_UsesLatestBillBeforeEachPayment()
        {
            using var context = GetInMemoryDbContext();

            context.Bills.AddRange(
                new LECO.Analytics.Domain.Entities.Bill
                {
                    BillId = "BILL-001",
                    AccountNo = "ACC-OPT-001",
                    EnteredDate = new DateTime(2026, 6, 1),
                    BillStatus = "Issued",
                    RoBillValue = 1000m,
                    MachineBillValue = 0m,
                    AccountBalance = 0m
                },
                new LECO.Analytics.Domain.Entities.Bill
                {
                    BillId = "BILL-002",
                    AccountNo = "ACC-OPT-001",
                    EnteredDate = new DateTime(2026, 6, 15),
                    BillStatus = "Issued",
                    RoBillValue = 1500m,
                    MachineBillValue = 0m,
                    AccountBalance = 0m
                });

            context.Payments.AddRange(
                new LECO.Analytics.Domain.Entities.Payment
                {
                    ReceiptNo = "RCPT-001",
                    AccountNo = "ACC-OPT-001",
                    TransactionDateTime = new DateTime(2026, 6, 20),
                    PaymentDateTime = new DateTime(2026, 6, 20),
                    TotalAmount = 1400m,
                    Status = "SUCCESS"
                },
                new LECO.Analytics.Domain.Entities.Payment
                {
                    ReceiptNo = "RCPT-002",
                    AccountNo = "ACC-OPT-001",
                    TransactionDateTime = new DateTime(2026, 6, 25),
                    PaymentDateTime = new DateTime(2026, 6, 25),
                    TotalAmount = 1600m,
                    Status = "SUCCESS"
                });

            await context.SaveChangesAsync();

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);

            var profile = await customerService.GetCustomerByAccountNoAsync("ACC-OPT-001");

            Assert.NotNull(profile);
            Assert.Equal(2, profile!.PaymentHistory.Count);
            Assert.Equal("BILL-002", profile.PaymentHistory[0].BillId);
            Assert.Equal("BILL-001", profile.PaymentHistory[1].BillId);
            Assert.Equal("2nd Week", profile.CurrentCategory);
        }

        [Fact]
        public async Task ReportService_GetSummary_RespectsDateAndStatusFilters()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);
            var reportService = new ReportService(context, categoryService, customerService);

            var summary = await reportService.GetSummaryAsync(
                startDate: new DateTime(2026, 6, 20),
                paymentStatus: "Paid");

            Assert.Equal(4, summary.TotalTransactions);
            Assert.Equal(4, summary.TotalCustomers);
            Assert.Equal(4, summary.CategoryDistribution.Count);
            Assert.Equal("1st Week", summary.CategoryDistribution.First().Category);
        }

        [Fact]
        public async Task ReportService_GetTransactions_FiltersByStatusAlias()
        {
            using var context = GetInMemoryDbContext();
            await DbInitializer.SeedDataAsync(context);

            var categoryService = new PaymentGapCategoryService();
            var customerService = new CustomerService(context, categoryService);
            var reportService = new ReportService(context, categoryService, customerService);

            var paidTransactions = (await reportService.GetTransactionsAsync(paymentStatus: "Paid")).ToList();

            Assert.Equal(10, paidTransactions.Count);
            Assert.All(paidTransactions, transaction => Assert.Equal("SUCCESS", transaction.PaymentStatus));
        }
    }
}
