using System;

namespace LECO.Analytics.Application.DTOs
{
    public class TransactionDto
    {
        public string BillId { get; set; } = string.Empty;
        public string ReceiptNo { get; set; } = string.Empty;
        public string AccountNo { get; set; } = string.Empty;
        public DateTime BillEnteredDate { get; set; }
        public DateTime PaymentTransactionDateTime { get; set; }
        public decimal BillAmount { get; set; }
        public decimal PaidAmount { get; set; }
        public int GapDays { get; set; }
        public string BucketCategory { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
    }
}
