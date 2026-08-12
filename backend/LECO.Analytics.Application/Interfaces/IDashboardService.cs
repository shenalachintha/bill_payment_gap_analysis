using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardMetricDto> GetDashboardMetricsAsync(string? billingCycle = null);
        Task<IEnumerable<WeeklySummaryDto>> GetWeeklySummaryAsync(string? billingCycle = null);
        Task<IEnumerable<TransactionDto>> GetTransactionsAsync(string? category = null, string? billingCycle = null);
        Task<IEnumerable<string>> GetBillingCyclesAsync();
    }
}
