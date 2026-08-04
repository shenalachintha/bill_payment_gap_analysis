namespace LECO.Analytics.Domain.Enums
{
    public enum PaymentGapBucket
    {
        FirstWeek = 1,  // 0 - 7 Days
        SecondWeek = 2, // 8 - 14 Days
        ThirdWeek = 3,  // 15 - 21 Days
        FourthWeek = 4, // 22 - 28 Days
        Late = 5        // > 28 Days
    }
}
