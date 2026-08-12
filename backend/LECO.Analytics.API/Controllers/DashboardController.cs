using System.Collections.Generic;
using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _dashboardService;

        public DashboardController(IDashboardService dashboardService)
        {
            _dashboardService = dashboardService;
        }

        /// <summary>
        /// Retrieves available distinct billing cycles.
        /// </summary>
        [HttpGet("billing-cycles")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<string>>), 200)]
        public async Task<IActionResult> GetBillingCycles()
        {
            var cycles = await _dashboardService.GetBillingCyclesAsync();
            return Ok(ApiResponse<IEnumerable<string>>.SuccessResponse(cycles, "Billing cycles retrieved successfully"));
        }

        /// <summary>
        /// Retrieves overall KPI dashboard metrics for payment gap analytics.
        /// </summary>
        [HttpGet("metrics")]
        [ProducesResponseType(typeof(ApiResponse<DashboardMetricDto>), 200)]
        public async Task<IActionResult> GetMetrics([FromQuery] string? billingCycle = null)
        {
            var metrics = await _dashboardService.GetDashboardMetricsAsync(billingCycle);
            return Ok(ApiResponse<DashboardMetricDto>.SuccessResponse(metrics, "Dashboard metrics retrieved successfully"));
        }

        /// <summary>
        /// Retrieves weekly summary analytics across all 5 payment gap categories.
        /// </summary>
        [HttpGet("weekly-summary")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<WeeklySummaryDto>>), 200)]
        public async Task<IActionResult> GetWeeklySummary([FromQuery] string? billingCycle = null)
        {
            var summaries = await _dashboardService.GetWeeklySummaryAsync(billingCycle);
            return Ok(ApiResponse<IEnumerable<WeeklySummaryDto>>.SuccessResponse(summaries, "Weekly gap summaries retrieved successfully"));
        }

        /// <summary>
        /// Retrieves transactions, optionally filtered by payment gap category and billing cycle.
        /// </summary>
        [HttpGet("transactions")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<TransactionDto>>), 200)]
        public async Task<IActionResult> GetTransactions([FromQuery] string? category = null, [FromQuery] string? billingCycle = null)
        {
            var transactions = await _dashboardService.GetTransactionsAsync(category, billingCycle);
            return Ok(ApiResponse<IEnumerable<TransactionDto>>.SuccessResponse(transactions, "Transactions retrieved successfully"));
        }
    }
}
