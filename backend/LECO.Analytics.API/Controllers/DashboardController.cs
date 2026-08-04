using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        [HttpGet("metrics")]
        public async Task<IActionResult> GetMetrics()
        {
            var metrics = await _dashboardService.GetDashboardMetricsAsync();
            return Ok(ApiResponse<DashboardMetricDto>.SuccessResponse(metrics, "Dashboard metrics retrieved successfully"));
        }

        [HttpGet("weekly-summary")]
        public async Task<IActionResult> GetWeeklySummary()
        {
            var summaries = await _dashboardService.GetWeeklySummariesAsync();
            return Ok(ApiResponse<object>.SuccessResponse(summaries, "Weekly gap summaries retrieved successfully"));
        }

        [HttpGet("recent-transactions")]
        public async Task<IActionResult> GetRecentTransactions([FromQuery] int count = 10)
        {
            var transactions = await _dashboardService.GetRecentTransactionsAsync(count);
            return Ok(ApiResponse<object>.SuccessResponse(transactions, "Recent transactions retrieved successfully"));
        }
    }
}
