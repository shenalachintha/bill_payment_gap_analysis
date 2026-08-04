using System;

namespace LECO.Analytics.Domain.Entities
{
    public class Bill
    {
        public string BillId { get; set; } = string.Empty;
        public string AccountNo { get; set; } = string.Empty;
        public string PackageId { get; set; } = string.Empty;
        public string BillingCycleCode { get; set; } = string.Empty;
        public string BillStatus { get; set; } = string.Empty;
        public string BatchId { get; set; } = string.Empty;
        public string AssignedRoCode { get; set; } = string.Empty;
        public DateTime EnteredDate { get; set; }
        public string ActualRoCode { get; set; } = string.Empty;
        public decimal RoBillValue { get; set; }
        public decimal MachineBillValue { get; set; }
        public decimal AccountBalance { get; set; }
        public string PrintedBy { get; set; } = string.Empty;
        public DateTime? PrintedDate { get; set; }
        public string LastUpdatedBy { get; set; } = string.Empty;
        public DateTime? LastUpdatedDate { get; set; }
    }
}
