using System;
using System.Security.Cryptography;
using System.Text;

namespace LECO.Analytics.Infrastructure.Security
{
    public static class PasswordHasher
    {
        public static string HashPassword(string password)
        {
            using var sha256 = SHA256.Create();
            var saltedPassword = $"LECO_SALT_2026_{password}";
            var bytes = Encoding.UTF8.GetBytes(saltedPassword);
            var hashBytes = sha256.ComputeHash(bytes);
            return Convert.ToBase64String(hashBytes);
        }

        public static bool VerifyPassword(string password, string hashedPassword)
        {
            var hashOfInput = HashPassword(password);
            return string.Equals(hashOfInput, hashedPassword);
        }
    }
}
