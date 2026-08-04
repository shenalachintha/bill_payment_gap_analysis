using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IDashboardService
    {
        Task<DashboardMetricDto> GetDashboardMetricsAsync();
        Task<IEnumerable<WeeklySummaryDto>> GetWeeklySummariesAsync();
        Task<IEnumerable<TransactionDto>> GetRecentTransactionsAsync(int count = 10);
    }
}
