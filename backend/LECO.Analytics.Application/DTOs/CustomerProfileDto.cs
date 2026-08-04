using System.Collections.Generic;

namespace LECO.Analytics.Application.DTOs
{
    public class CustomerProfileDto
    {
        public string AccountNo { get; set; } = string.Empty;
        public string PackageId { get; set; } = string.Empty;
        public string BillingCycleCode { get; set; } = string.Empty;
        public decimal AccountBalance { get; set; }
        public int AverageGapDays { get; set; }
        public string DominantBucket { get; set; } = string.Empty;
        public List<TransactionDto> TransactionHistory { get; set; } = new List<TransactionDto>();
    }
}
