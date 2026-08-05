using System;
using LECO.Analytics.Application.Interfaces;
using LECO.Analytics.Domain.Enums;

namespace LECO.Analytics.Application.Services
{
    public class PaymentGapCategoryService : IPaymentGapCategoryService
    {
        public int CalculateGapDays(DateTime billEnteredDate, DateTime paymentTransactionDateTime)
        {
            var diff = paymentTransactionDateTime.Date - billEnteredDate.Date;
            return diff.Days < 0 ? 0 : diff.Days;
        }

        public PaymentCategory GetCategory(int gapDays)
        {
            if (gapDays <= 7) return PaymentCategory.FirstWeek;
            if (gapDays <= 14) return PaymentCategory.SecondWeek;
            if (gapDays <= 21) return PaymentCategory.ThirdWeek;
            if (gapDays <= 28) return PaymentCategory.FourthWeek;
            return PaymentCategory.Late;
        }

        public string GetCategoryDisplayName(PaymentCategory category)
        {
            return category switch
            {
                PaymentCategory.FirstWeek => "1st Week",
                PaymentCategory.SecondWeek => "2nd Week",
                PaymentCategory.ThirdWeek => "3rd Week",
                PaymentCategory.FourthWeek => "4th Week",
                PaymentCategory.Late => "Late",
                _ => "Unknown"
            };
        }

        public string GetCategoryDisplayName(int gapDays)
        {
            return GetCategoryDisplayName(GetCategory(gapDays));
        }

        public bool TryParseCategory(string input, out PaymentCategory category)
        {
            category = PaymentCategory.FirstWeek;
            if (string.IsNullOrWhiteSpace(input)) return false;

            var clean = input.Trim().ToLowerInvariant();
            if (clean == "1st week" || clean == "1st" || clean == "firstweek" || clean == "first week" || clean == "1")
            {
                category = PaymentCategory.FirstWeek;
                return true;
            }
            if (clean == "2nd week" || clean == "2nd" || clean == "secondweek" || clean == "second week" || clean == "2")
            {
                category = PaymentCategory.SecondWeek;
                return true;
            }
            if (clean == "3rd week" || clean == "3rd" || clean == "thirdweek" || clean == "third week" || clean == "3")
            {
                category = PaymentCategory.ThirdWeek;
                return true;
            }
            if (clean == "4th week" || clean == "4th" || clean == "fourthweek" || clean == "fourth week" || clean == "4")
            {
                category = PaymentCategory.FourthWeek;
                return true;
            }
            if (clean == "late" || clean == "5")
            {
                category = PaymentCategory.Late;
                return true;
            }

            return Enum.TryParse(input, true, out category);
        }
    }
}
