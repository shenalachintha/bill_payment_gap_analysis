namespace LECO.Analytics.Application.DTOs
{
    public class DashboardMetricDto
    {
        public int TotalBills { get; set; }
        public int TotalPayments { get; set; }
        public decimal TotalRevenue { get; set; }
        public double AveragePaymentGap { get; set; }
        public double LatePaymentPercentage { get; set; }
    }
}
