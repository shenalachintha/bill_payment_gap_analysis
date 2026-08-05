namespace LECO.Analytics.Application.DTOs
{
    public class WeeklySummaryDto
    {
        public string Category { get; set; } = string.Empty;
        public int CustomerCount { get; set; }
        public double Percentage { get; set; }
        public decimal TotalRevenue { get; set; }
        public double AverageGapDays { get; set; }
    }
}
