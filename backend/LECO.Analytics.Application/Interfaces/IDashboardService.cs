using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardMetricDto> GetDashboardMetricsAsync();
        Task<IEnumerable<WeeklySummaryDto>> GetWeeklySummaryAsync();
        Task<IEnumerable<TransactionDto>> GetTransactionsAsync(string? category = null);
    }
}
