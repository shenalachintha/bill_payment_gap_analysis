using System;
using System.Collections.Generic;

namespace LECO.Analytics.Application.DTOs
{
    public class ReportSummaryDto
    {
        public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
        public int TotalCustomers { get; set; }
        public int TotalTransactions { get; set; }
        public decimal TotalRevenue { get; set; }
        public double AveragePaymentGap { get; set; }
        public double LatePaymentPercentage { get; set; }
        public List<WeeklySummaryDto> CategoryDistribution { get; set; } = new();
    }
}