using System;
using LECO.Analytics.Domain.Enums;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IPaymentGapCategoryService
    {
        int CalculateGapDays(DateTime billEnteredDate, DateTime paymentTransactionDateTime);
        PaymentCategory GetCategory(int gapDays);
        string GetCategoryDisplayName(PaymentCategory category);
        string GetCategoryDisplayName(int gapDays);
        bool TryParseCategory(string input, out PaymentCategory category);
    }
}
