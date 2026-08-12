using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IReportService
    {
        Task<ReportSummaryDto> GetSummaryAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null, string? billingCycle = null);
        Task<IEnumerable<ReportTransactionDto>> GetTransactionsAsync(DateTime? startDate = null, DateTime? endDate = null, string? category = null, string? paymentStatus = null, decimal? minAmount = null, decimal? maxAmount = null, string? billingCycle = null);
        Task<CustomerProfileDto?> GetCustomerReportAsync(string accountNo);
    }
}