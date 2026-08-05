using System;
using System.Collections.Generic;

namespace LECO.Analytics.Application.DTOs
{
    public class BillSummaryDto
    {
        public string BillId { get; set; } = string.Empty;
        public string AccountNo { get; set; } = string.Empty;
        public string PackageId { get; set; } = string.Empty;
        public string BillingCycleCode { get; set; } = string.Empty;
        public string BillStatus { get; set; } = string.Empty;
        public DateTime EnteredDate { get; set; }
        public decimal BillAmount { get; set; }
        public decimal AccountBalance { get; set; }
    }

    public class CustomerProfileDto
    {
        public string AccountNo { get; set; } = string.Empty;
        public BillSummaryDto? CurrentBill { get; set; }
        public List<TransactionDto> PaymentHistory { get; set; } = new List<TransactionDto>();
        public decimal TotalPaidAmount { get; set; }
        public double AverageGapDays { get; set; }
        public string CurrentCategory { get; set; } = string.Empty;
    }
}
