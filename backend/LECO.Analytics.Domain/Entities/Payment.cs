using System;

namespace LECO.Analytics.Domain.Entities
{
    public class Payment
    {
        public string ReceiptNo { get; set; } = string.Empty;
        public decimal TotalAmount { get; set; }
        public int PaymentMethodCombination { get; set; }
        public int PaymentTypeCombination { get; set; }
        public DateTime PaymentDateTime { get; set; }
        public DateTime TransactionDateTime { get; set; }
        public int CollectionPointId { get; set; }
        public string AccountNo { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public decimal AllocatedAmount { get; set; }
        public string SmsStatus { get; set; } = string.Empty;
        public DateTime? SmsDeliveryDate { get; set; }
    }
}
