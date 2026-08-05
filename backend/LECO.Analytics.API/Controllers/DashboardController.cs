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
        /// Retrieves overall KPI dashboard metrics for payment gap analytics.
        /// </summary>
        /// <returns>Dashboard metrics including total bills, payments, revenue, average payment gap, and late payment percentage.</returns>
        [HttpGet("metrics")]
        [ProducesResponseType(typeof(ApiResponse<DashboardMetricDto>), 200)]
        public async Task<IActionResult> GetMetrics()
        {
            var metrics = await _dashboardService.GetDashboardMetricsAsync();
            return Ok(ApiResponse<DashboardMetricDto>.SuccessResponse(metrics, "Dashboard metrics retrieved successfully"));
        }

        /// <summary>
        /// Retrieves weekly summary analytics across all 5 payment gap categories.
        /// </summary>
        /// <returns>Weekly summary metrics for 1st Week, 2nd Week, 3rd Week, 4th Week, and Late categories.</returns>
        [HttpGet("weekly-summary")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<WeeklySummaryDto>>), 200)]
        public async Task<IActionResult> GetWeeklySummary()
        {
            var summaries = await _dashboardService.GetWeeklySummaryAsync();
            return Ok(ApiResponse<IEnumerable<WeeklySummaryDto>>.SuccessResponse(summaries, "Weekly gap summaries retrieved successfully"));
        }

        /// <summary>
        /// Retrieves transactions, optionally filtered by payment gap category.
        /// </summary>
        /// <param name="category">Optional payment category filter (e.g. "1st Week", "2nd Week", "3rd Week", "4th Week", "Late").</param>
        /// <returns>List of transactions matching the category filter or all transactions if empty.</returns>
        [HttpGet("transactions")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<TransactionDto>>), 200)]
        public async Task<IActionResult> GetTransactions([FromQuery] string? category = null)
        {
            var transactions = await _dashboardService.GetTransactionsAsync(category);
            return Ok(ApiResponse<IEnumerable<TransactionDto>>.SuccessResponse(transactions, "Transactions retrieved successfully"));
        }
    }
}
