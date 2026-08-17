using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Helpers
{
    public static class PdfChartGenerator
    {
        public static string GeneratePieChartSvg(List<WeeklySummaryDto>? categories, int width = 360, int height = 180)
        {
            if (categories == null || !categories.Any())
            {
                return GetEmptyChartSvg("No Category Data Available", width, height);
            }

            var totalCount = categories.Sum(c => c.CustomerCount);
            if (totalCount <= 0)
            {
                return GetEmptyChartSvg("No Customers Found", width, height);
            }

            var sb = new StringBuilder();
            sb.AppendLine($"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {width} {height}\" width=\"100%\" height=\"100%\">");
            
            // Subtle card background grid
            sb.AppendLine($"  <rect width=\"{width}\" height=\"{height}\" rx=\"8\" fill=\"#F8FAFC\" stroke=\"#E2E8F0\" stroke-width=\"1\"/>");

            double cx = 85;
            double cy = 90;
            double R = 62;
            double r = 36;
            double currentAngle = -Math.PI / 2.0;

            foreach (var cat in categories)
            {
                if (cat.CustomerCount <= 0) continue;

                var sliceAngle = (2.0 * Math.PI * cat.CustomerCount) / totalCount;
                var endAngle = currentAngle + sliceAngle;

                var color = GetCategoryHexColor(cat.Category);

                // Calculations for Donut Slice
                double x1 = cx + R * Math.Cos(currentAngle);
                double y1 = cy + R * Math.Sin(currentAngle);
                double x2 = cx + R * Math.Cos(endAngle);
                double y2 = cy + R * Math.Sin(endAngle);

                double x3 = cx + r * Math.Cos(endAngle);
                double y3 = cy + r * Math.Sin(endAngle);
                double x4 = cx + r * Math.Cos(currentAngle);
                double y4 = cy + r * Math.Sin(currentAngle);

                int largeArc = sliceAngle > Math.PI ? 1 : 0;

                // Handle case where single category represents 100%
                if (Math.Abs(sliceAngle - 2.0 * Math.PI) < 0.001)
                {
                    sb.AppendLine($"  <circle cx=\"{cx.ToString(CultureInfo.InvariantCulture)}\" cy=\"{cy.ToString(CultureInfo.InvariantCulture)}\" r=\"{R.ToString(CultureInfo.InvariantCulture)}\" fill=\"{color}\"/>");
                    sb.AppendLine($"  <circle cx=\"{cx.ToString(CultureInfo.InvariantCulture)}\" cy=\"{cy.ToString(CultureInfo.InvariantCulture)}\" r=\"{r.ToString(CultureInfo.InvariantCulture)}\" fill=\"#F8FAFC\"/>");
                }
                else
                {
                    sb.AppendLine(string.Format(CultureInfo.InvariantCulture,
                        "  <path d=\"M {0:F2} {1:F2} A {2:F2} {2:F2} 0 {3} 1 {4:F2} {5:F2} L {6:F2} {7:F2} A {8:F2} {8:F2} 0 {3} 0 {9:F2} {10:F2} Z\" fill=\"{11}\" stroke=\"#FFFFFF\" stroke-width=\"1.5\"/>",
                        x1, y1, R, largeArc, x2, y2, x3, y3, r, x4, y4, color));
                }

                currentAngle = endAngle;
            }

            // Center donut label
            sb.AppendLine($"  <text x=\"{cx.ToString(CultureInfo.InvariantCulture)}\" y=\"{(cy - 3).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"middle\" font-size=\"12\" font-weight=\"bold\" fill=\"#0F172A\" font-family=\"Helvetica, Arial, sans-serif\">{totalCount}</text>");
            sb.AppendLine($"  <text x=\"{cx.ToString(CultureInfo.InvariantCulture)}\" y=\"{(cy + 11).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"middle\" font-size=\"8.5\" fill=\"#64748B\" font-family=\"Helvetica, Arial, sans-serif\">Customers</text>");

            // Legend on right side
            double legendX = 165;
            double legendY = 22;

            foreach (var cat in categories)
            {
                var color = GetCategoryHexColor(cat.Category);
                var pct = (cat.CustomerCount * 100.0) / totalCount;

                sb.AppendLine($"  <rect x=\"{legendX.ToString(CultureInfo.InvariantCulture)}\" y=\"{legendY.ToString(CultureInfo.InvariantCulture)}\" width=\"10\" height=\"10\" rx=\"2.5\" fill=\"{color}\"/>");
                sb.AppendLine($"  <text x=\"{(legendX + 16).ToString(CultureInfo.InvariantCulture)}\" y=\"{(legendY + 8.5).ToString(CultureInfo.InvariantCulture)}\" font-size=\"9\" font-weight=\"600\" fill=\"#334155\" font-family=\"Helvetica, Arial, sans-serif\">{EscapeXml(cat.Category)}</text>");
                sb.AppendLine($"  <text x=\"{(width - 12).ToString(CultureInfo.InvariantCulture)}\" y=\"{(legendY + 8.5).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"end\" font-size=\"8.5\" font-weight=\"bold\" fill=\"#0F172A\" font-family=\"Helvetica, Arial, sans-serif\">{pct:F1}% ({cat.CustomerCount})</text>");

                legendY += 24;
            }

            sb.AppendLine("</svg>");
            return sb.ToString();
        }

        public static string GenerateRevenueBarChartSvg(List<WeeklySummaryDto>? categories, int width = 360, int height = 180)
        {
            if (categories == null || !categories.Any())
            {
                return GetEmptyChartSvg("No Revenue Data Available", width, height);
            }

            var maxRevenue = (double)categories.Max(c => c.TotalRevenue);
            if (maxRevenue <= 0) maxRevenue = 1.0;

            var sb = new StringBuilder();
            sb.AppendLine($"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {width} {height}\" width=\"100%\" height=\"100%\">");
            sb.AppendLine($"  <rect width=\"{width}\" height=\"{height}\" rx=\"8\" fill=\"#F8FAFC\" stroke=\"#E2E8F0\" stroke-width=\"1\"/>");

            double labelWidth = 72;
            double chartRight = width - 70;
            double availableWidth = chartRight - labelWidth;

            double startY = 22;
            double barHeight = 16;
            double spacing = 28;

            for (int i = 0; i < categories.Count; i++)
            {
                var cat = categories[i];
                var y = startY + i * spacing;
                var color = GetCategoryHexColor(cat.Category);
                var revenue = (double)cat.TotalRevenue;
                var barW = Math.Max(4.0, (revenue / maxRevenue) * availableWidth);

                // Y-Axis label
                sb.AppendLine($"  <text x=\"{(labelWidth - 6).ToString(CultureInfo.InvariantCulture)}\" y=\"{(y + 11.5).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"end\" font-size=\"9\" font-weight=\"600\" fill=\"#334155\" font-family=\"Helvetica, Arial, sans-serif\">{EscapeXml(cat.Category)}</text>");

                // Background track
                sb.AppendLine($"  <rect x=\"{labelWidth.ToString(CultureInfo.InvariantCulture)}\" y=\"{y.ToString(CultureInfo.InvariantCulture)}\" width=\"{availableWidth.ToString(CultureInfo.InvariantCulture)}\" height=\"{barHeight.ToString(CultureInfo.InvariantCulture)}\" rx=\"4\" fill=\"#E2E8F0\" opacity=\"0.5\"/>");

                // Filled Bar
                sb.AppendLine($"  <rect x=\"{labelWidth.ToString(CultureInfo.InvariantCulture)}\" y=\"{y.ToString(CultureInfo.InvariantCulture)}\" width=\"{barW.ToString(CultureInfo.InvariantCulture)}\" height=\"{barHeight.ToString(CultureInfo.InvariantCulture)}\" rx=\"4\" fill=\"{color}\"/>");

                // Value Text callout
                var formattedVal = FormatCurrencyShort(revenue);
                sb.AppendLine($"  <text x=\"{(labelWidth + barW + 6).ToString(CultureInfo.InvariantCulture)}\" y=\"{(y + 11.5).ToString(CultureInfo.InvariantCulture)}\" font-size=\"8.5\" font-weight=\"bold\" fill=\"#0F172A\" font-family=\"Helvetica, Arial, sans-serif\">{formattedVal}</text>");
            }

            sb.AppendLine("</svg>");
            return sb.ToString();
        }

        public static string GenerateGapDaysColumnChartSvg(List<WeeklySummaryDto>? categories, int width = 360, int height = 180)
        {
            if (categories == null || !categories.Any())
            {
                return GetEmptyChartSvg("No Gap Analytics Available", width, height);
            }

            var maxGap = Math.Max(30.0, categories.Max(c => c.AverageGapDays));

            var sb = new StringBuilder();
            sb.AppendLine($"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {width} {height}\" width=\"100%\" height=\"100%\">");
            sb.AppendLine($"  <rect width=\"{width}\" height=\"{height}\" rx=\"8\" fill=\"#F8FAFC\" stroke=\"#E2E8F0\" stroke-width=\"1\"/>");

            double plotYTop = 25;
            double plotYBottom = 142;
            double availableHeight = plotYBottom - plotYTop;

            // Horizontal Grid Lines
            for (int step = 0; step <= 3; step++)
            {
                double val = (maxGap / 3.0) * step;
                double gridY = plotYBottom - (step / 3.0) * availableHeight;
                sb.AppendLine($"  <line x1=\"25\" y1=\"{gridY.ToString(CultureInfo.InvariantCulture)}\" x2=\"{width - 15}\" y2=\"{gridY.ToString(CultureInfo.InvariantCulture)}\" stroke=\"#CBD5E1\" stroke-width=\"0.75\" stroke-dasharray=\"3 3\"/>");
                sb.AppendLine($"  <text x=\"20\" y=\"{(gridY + 3).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"end\" font-size=\"7.5\" fill=\"#94A3B8\" font-family=\"Helvetica, Arial, sans-serif\">{val:F0}d</text>");
            }

            int count = categories.Count;
            double startX = 35;
            double endX = width - 20;
            double stepX = (endX - startX) / count;
            double barWidth = Math.Min(34.0, stepX * 0.55);

            for (int i = 0; i < count; i++)
            {
                var cat = categories[i];
                var color = GetCategoryHexColor(cat.Category);
                var gap = cat.AverageGapDays;

                double barHeightVal = Math.Max(3.0, (gap / maxGap) * availableHeight);
                double barX = startX + i * stepX + (stepX - barWidth) / 2.0;
                double barY = plotYBottom - barHeightVal;

                // Column Bar
                sb.AppendLine($"  <rect x=\"{barX.ToString(CultureInfo.InvariantCulture)}\" y=\"{barY.ToString(CultureInfo.InvariantCulture)}\" width=\"{barWidth.ToString(CultureInfo.InvariantCulture)}\" height=\"{barHeightVal.ToString(CultureInfo.InvariantCulture)}\" rx=\"3\" fill=\"{color}\"/>");

                // Value label on top of bar
                sb.AppendLine($"  <text x=\"{(barX + barWidth / 2.0).ToString(CultureInfo.InvariantCulture)}\" y=\"{(barY - 4).ToString(CultureInfo.InvariantCulture)}\" text-anchor=\"middle\" font-size=\"8.5\" font-weight=\"bold\" fill=\"#0F172A\" font-family=\"Helvetica, Arial, sans-serif\">{gap:F1}d</text>");

                // Category X-Axis label
                sb.AppendLine($"  <text x=\"{(barX + barWidth / 2.0).ToString(CultureInfo.InvariantCulture)}\" y=\"156\" text-anchor=\"middle\" font-size=\"8\" font-weight=\"600\" fill=\"#334155\" font-family=\"Helvetica, Arial, sans-serif\">{EscapeXml(cat.Category)}</text>");
            }

            sb.AppendLine("</svg>");
            return sb.ToString();
        }

        private static string GetEmptyChartSvg(string message, int width, int height)
        {
            return $"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 {width} {height}\" width=\"100%\" height=\"100%\">" +
                   $"  <rect width=\"{width}\" height=\"{height}\" rx=\"8\" fill=\"#F8FAFC\" stroke=\"#E2E8F0\" stroke-width=\"1\"/>" +
                   $"  <text x=\"{width / 2}\" y=\"{height / 2}\" text-anchor=\"middle\" font-size=\"11\" fill=\"#94A3B8\" font-family=\"Helvetica, Arial, sans-serif\">{EscapeXml(message)}</text>" +
                   $"</svg>";
        }

        private static string GetCategoryHexColor(string category)
        {
            return category?.Trim().ToLowerInvariant() switch
            {
                "1st week" => "#10B981", // Emerald Green
                "2nd week" => "#2563EB", // Royal Blue
                "3rd week" => "#D97706", // Amber Gold
                "4th week" => "#EA580C", // Orange
                "late"     => "#E11D48", // Rose Red
                _          => "#64748B"  // Slate
            };
        }

        private static string FormatCurrencyShort(double amount)
        {
            if (amount >= 1_000_000)
            {
                return $"Rs. {(amount / 1_000_000.0):F2}M";
            }
            if (amount >= 1_000)
            {
                return $"Rs. {(amount / 1_000.0):F1}k";
            }
            return $"Rs. {amount:N0}";
        }

        private static string EscapeXml(string input)
        {
            if (string.IsNullOrEmpty(input)) return string.Empty;
            return input
                .Replace("&", "&amp;")
                .Replace("<", "&lt;")
                .Replace(">", "&gt;")
                .Replace("\"", "&quot;")
                .Replace("'", "&apos;");
        }
    }
}
