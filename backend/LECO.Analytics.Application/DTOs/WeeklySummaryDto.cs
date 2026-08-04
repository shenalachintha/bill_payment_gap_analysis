namespace LECO.Analytics.Application.DTOs
{
    public class WeeklySummaryDto
    {
        public string BucketName { get; set; } = string.Empty;
        public string DayRange { get; set; } = string.Empty;
        public int CustomerCount { get; set; }
        public decimal TotalAmountBilled { get; set; }
        public decimal TotalAmountPaid { get; set; }
        public double PercentageOfTotal { get; set; }
    }
}
