namespace LECO.Analytics.Domain.Enums
{
    public enum PaymentCategory
    {
        FirstWeek = 1,  // 0 - 7 Days ("1st Week")
        SecondWeek = 2, // 8 - 14 Days ("2nd Week")
        ThirdWeek = 3,  // 15 - 21 Days ("3rd Week")
        FourthWeek = 4, // 22 - 28 Days ("4th Week")
        Late = 5        // > 28 Days ("Late")
    }
}
