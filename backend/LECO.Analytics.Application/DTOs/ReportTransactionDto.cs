using System;

namespace LECO.Analytics.Application.DTOs
{
    public class ReportTransactionDto
    {
        public string BillId { get; set; } = string.Empty;
        public string ReceiptNo { get; set; } = string.Empty;
        public string AccountNo { get; set; } = string.Empty;
        public DateTime BillDate { get; set; }
        public DateTime PaymentDate { get; set; }
        public int GapDays { get; set; }
        public string Category { get; set; } = string.Empty;
        public decimal BillAmount { get; set; }
        public decimal PaymentAmount { get; set; }
        public string BillStatus { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
    }
}