namespace LECO.Analytics.Application.DTOs
{
    public class DashboardMetricDto
    {
        public decimal TotalRevenueBilled { get; set; }
        public decimal TotalRevenueCollected { get; set; }
        public int TotalBillsCount { get; set; }
        public int TotalPaymentsCount { get; set; }
        public double AveragePaymentGapDays { get; set; }
        public int TotalCustomersCount { get; set; }
    }
}
