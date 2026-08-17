using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OfficeOpenXml;
using OfficeOpenXml.Style;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using LECO.Analytics.Application.Helpers;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Route("api/reports")]
    [Authorize]
    public class ReportController : ControllerBase
    {
        private readonly IReportService _reportService;

        public ReportController(IReportService reportService)
        {
            _reportService = reportService;
        }

        [HttpGet("summary")]
        [ProducesResponseType(typeof(ApiResponse<ReportSummaryDto>), 200)]
        public async Task<IActionResult> GetSummary([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null, [FromQuery] string? billingCycle = null)
        {
            var summary = await _reportService.GetSummaryAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);
            return Ok(ApiResponse<ReportSummaryDto>.SuccessResponse(summary, "Report summary retrieved successfully"));
        }

        [HttpGet("transactions")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<ReportTransactionDto>>), 200)]
        public async Task<IActionResult> GetTransactions([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null, [FromQuery] string? billingCycle = null)
        {
            var transactions = await _reportService.GetTransactionsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);
            return Ok(ApiResponse<IEnumerable<ReportTransactionDto>>.SuccessResponse(transactions, "Report transactions retrieved successfully"));
        }

        [HttpGet("customer/{accountNo}")]
        [ProducesResponseType(typeof(ApiResponse<CustomerProfileDto>), 200)]
        public async Task<IActionResult> GetCustomerReport(string accountNo)
        {
            if (string.IsNullOrWhiteSpace(accountNo))
            {
                return BadRequest(ApiResponse<object>.FailureResponse("Account number is required and cannot be empty.", statusCode: 400));
            }

            var report = await _reportService.GetCustomerReportAsync(accountNo);
            if (report == null)
            {
                return NotFound(ApiResponse<object>.FailureResponse($"Customer with account number '{accountNo}' not found.", statusCode: 404));
            }

            return Ok(ApiResponse<CustomerProfileDto>.SuccessResponse(report, "Customer report retrieved successfully"));
        }

        [HttpGet("transactions/export")]
        public async Task<IActionResult> ExportTransactions([FromQuery] string format = "csv", [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null, [FromQuery] string? billingCycle = null)
        {
            var transactions = (await _reportService.GetTransactionsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle)).ToList();
            var summary = await _reportService.GetSummaryAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);
            return CreateExportResult(format, "transactions", transactions, summary, billingCycle);
        }

        [HttpGet("summary/export")]
        public async Task<IActionResult> ExportSummary([FromQuery] string format = "csv", [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null, [FromQuery] string? billingCycle = null)
        {
            var summary = await _reportService.GetSummaryAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount, billingCycle);
            var exportDate = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);
            var normalized = format.Trim().ToLowerInvariant();

            return normalized switch
            {
                "excel" or "xlsx" => ExportSummaryExcel("summary", exportDate, summary),
                "pdf" => ExportSummaryPdf("summary", exportDate, summary, billingCycle),
                _ => ExportSummaryCsv("summary", exportDate, summary)
            };
        }

        [HttpGet("customer/{accountNo}/export")]
        public async Task<IActionResult> ExportCustomer(string accountNo, [FromQuery] string format = "pdf")
        {
            var customer = await _reportService.GetCustomerReportAsync(accountNo);
            if (customer == null)
            {
                return NotFound(ApiResponse<object>.FailureResponse($"Customer with account number '{accountNo}' not found.", statusCode: 404));
            }

            return CreateExportResult(format, $"customer-{accountNo}", customer.PaymentHistory.Select(x => new ReportTransactionDto
            {
                BillId = x.BillId,
                ReceiptNo = string.Empty,
                AccountNo = x.AccountNo,
                BillDate = x.BillDate,
                PaymentDate = x.PaymentDate,
                GapDays = x.GapDays,
                Category = x.Category,
                BillAmount = x.BillAmount,
                PaymentAmount = x.PaymentAmount,
                BillStatus = x.BillStatus,
                PaymentStatus = x.PaymentStatus
            }).ToList(), (ReportSummaryDto?)null, null);
        }

        private IActionResult CreateExportResult(string format, string baseName, IEnumerable<ReportTransactionDto> transactions, ReportSummaryDto? summary, string? billingCycle = null)
        {
            var normalized = format.Trim().ToLowerInvariant();
            var exportDate = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);

            return normalized switch
            {
                "excel" or "xlsx" => ExportExcel(baseName, exportDate, transactions.ToList(), summary),
                "pdf" => ExportPdf(baseName, exportDate, transactions.ToList(), summary, billingCycle),
                _ => ExportCsv(baseName, exportDate, transactions.ToList(), summary)
            };
        }

        private IActionResult ExportCsv(string baseName, string exportDate, List<ReportTransactionDto> rows, ReportSummaryDto? summary)
        {
            var csv = new StringBuilder();
            csv.AppendLine("Bill ID,Receipt No,Account No,Bill Date,Payment Date,Gap Days,Category,Bill Amount,Payment Amount,Bill Status,Payment Status");

            foreach (var row in rows)
            {
                csv.AppendLine(string.Join(",", new[]
                {
                    EscapeCsv(row.BillId),
                    EscapeCsv(row.ReceiptNo),
                    EscapeCsv(row.AccountNo),
                    EscapeCsv(row.BillDate.ToString("yyyy-MM-dd")),
                    EscapeCsv(row.PaymentDate.ToString("yyyy-MM-dd")),
                    row.GapDays.ToString(CultureInfo.InvariantCulture),
                    EscapeCsv(row.Category),
                    row.BillAmount.ToString(CultureInfo.InvariantCulture),
                    row.PaymentAmount.ToString(CultureInfo.InvariantCulture),
                    EscapeCsv(row.BillStatus),
                    EscapeCsv(row.PaymentStatus)
                }));
            }

            if (summary != null)
            {
                csv.AppendLine();
                csv.AppendLine("Summary");
                csv.AppendLine($"Total Customers,{summary.TotalCustomers}");
                csv.AppendLine($"Total Transactions,{summary.TotalTransactions}");
                csv.AppendLine($"Total Revenue,{summary.TotalRevenue.ToString(CultureInfo.InvariantCulture)}");
                csv.AppendLine($"Average Payment Gap,{summary.AveragePaymentGap.ToString(CultureInfo.InvariantCulture)}");
                csv.AppendLine($"Late Payment Percentage,{summary.LatePaymentPercentage.ToString(CultureInfo.InvariantCulture)}");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"{baseName}-{exportDate}.csv");
        }

        private IActionResult ExportExcel(string baseName, string exportDate, List<ReportTransactionDto> rows, ReportSummaryDto? summary)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            using var package = new ExcelPackage();

            var worksheet = package.Workbook.Worksheets.Add("Transactions");
            var headers = new[] { "Bill ID", "Receipt No", "Account No", "Bill Date", "Payment Date", "Gap Days", "Category", "Bill Amount", "Payment Amount", "Bill Status", "Payment Status" };
            for (var index = 0; index < headers.Length; index++)
            {
                worksheet.Cells[1, index + 1].Value = headers[index];
                worksheet.Cells[1, index + 1].Style.Font.Bold = true;
                worksheet.Cells[1, index + 1].Style.Fill.PatternType = ExcelFillStyle.Solid;
                worksheet.Cells[1, index + 1].Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.FromArgb(15, 23, 42));
                worksheet.Cells[1, index + 1].Style.Font.Color.SetColor(System.Drawing.Color.White);
            }

            for (var rowIndex = 0; rowIndex < rows.Count; rowIndex++)
            {
                var row = rows[rowIndex];
                var excelRow = rowIndex + 2;
                worksheet.Cells[excelRow, 1].Value = row.BillId;
                worksheet.Cells[excelRow, 2].Value = row.ReceiptNo;
                worksheet.Cells[excelRow, 3].Value = row.AccountNo;
                worksheet.Cells[excelRow, 4].Value = row.BillDate.ToString("yyyy-MM-dd");
                worksheet.Cells[excelRow, 5].Value = row.PaymentDate.ToString("yyyy-MM-dd");
                worksheet.Cells[excelRow, 6].Value = row.GapDays;
                worksheet.Cells[excelRow, 7].Value = row.Category;
                worksheet.Cells[excelRow, 8].Value = row.BillAmount;
                worksheet.Cells[excelRow, 9].Value = row.PaymentAmount;
                worksheet.Cells[excelRow, 10].Value = row.BillStatus;
                worksheet.Cells[excelRow, 11].Value = row.PaymentStatus;
            }

            if (summary != null)
            {
                var summarySheet = package.Workbook.Worksheets.Add("Summary");
                summarySheet.Cells[1, 1].Value = "Total Customers";
                summarySheet.Cells[1, 2].Value = summary.TotalCustomers;
                summarySheet.Cells[2, 1].Value = "Total Transactions";
                summarySheet.Cells[2, 2].Value = summary.TotalTransactions;
                summarySheet.Cells[3, 1].Value = "Total Revenue";
                summarySheet.Cells[3, 2].Value = summary.TotalRevenue;
                summarySheet.Cells[4, 1].Value = "Average Gap Days";
                summarySheet.Cells[4, 2].Value = summary.AveragePaymentGap;
                summarySheet.Cells[5, 1].Value = "Late Payment %";
                summarySheet.Cells[5, 2].Value = summary.LatePaymentPercentage;

                summarySheet.Cells[7, 1].Value = "Category";
                summarySheet.Cells[7, 2].Value = "Customer Count";
                summarySheet.Cells[7, 3].Value = "Percentage";
                summarySheet.Cells[7, 4].Value = "Total Revenue";
                summarySheet.Cells[7, 5].Value = "Average Gap Days";

                for (var index = 0; index < summary.CategoryDistribution.Count; index++)
                {
                    var item = summary.CategoryDistribution[index];
                    var excelRow = index + 8;
                    summarySheet.Cells[excelRow, 1].Value = item.Category;
                    summarySheet.Cells[excelRow, 2].Value = item.CustomerCount;
                    summarySheet.Cells[excelRow, 3].Value = item.Percentage;
                    summarySheet.Cells[excelRow, 4].Value = item.TotalRevenue;
                    summarySheet.Cells[excelRow, 5].Value = item.AverageGapDays;
                }

                summarySheet.Cells[summarySheet.Dimension.Address].AutoFitColumns();
            }

            worksheet.Cells[worksheet.Dimension.Address].AutoFitColumns();
            return File(package.GetAsByteArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{baseName}-{exportDate}.xlsx");
        }

        private IActionResult ExportPdf(string baseName, string exportDate, List<ReportTransactionDto> rows, ReportSummaryDto? summary, string? billingCycle = null)
        {
            QuestPDF.Settings.License = LicenseType.Community;
            var cycleLabel = string.IsNullOrWhiteSpace(billingCycle) ? "CYC-01 (June 2026)" : billingCycle;

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4.Landscape());
                    page.Margin(18);
                    page.DefaultTextStyle(x => x.FontSize(8.5f).FontFamily("Helvetica"));

                    page.Header().Column(column =>
                    {
                        column.Item().Background("#0F172A").Padding(12).Row(row =>
                        {
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().Text("LECO BILL PAYMENT GAP ANALYTICS REPORT").Bold().FontSize(16).FontColor(Colors.White);
                                col.Item().Text("Lanka Electricity Company (Private) Limited — Transaction Audit & Analytics").FontSize(9).FontColor(Colors.Grey.Lighten2);
                            });

                            row.ConstantItem(180).Column(col =>
                            {
                                col.Item().AlignRight().Text($"CYCLE: {cycleLabel}").Bold().FontSize(11).FontColor(Colors.Cyan.Lighten2);
                                col.Item().AlignRight().Text($"Export Date: {DateTime.UtcNow:yyyy-MM-dd HH:mm} UTC").FontSize(8).FontColor(Colors.Grey.Lighten1);
                            });
                        });
                    });

                    page.Content().Column(column =>
                    {
                        if (summary != null)
                        {
                            column.Item().PaddingTop(10).Text($"EXECUTIVE OVERVIEW ({cycleLabel})").Bold().FontSize(11).FontColor("#0F172A");

                            column.Item().PaddingTop(4).Table(table =>
                            {
                                table.ColumnsDefinition(cols =>
                                {
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                });

                                table.Header(header =>
                                {
                                    header.Cell().Element(TableHeaderStyle).Text("Total Customers");
                                    header.Cell().Element(TableHeaderStyle).Text("Total Bills");
                                    header.Cell().Element(TableHeaderStyle).Text("Total Revenue (LKR)");
                                    header.Cell().Element(TableHeaderStyle).Text("Avg Gap (Days)");
                                    header.Cell().Element(TableHeaderStyle).Text("Late Payment %");
                                });

                                table.Cell().Element(TableCellStyle).Text(summary.TotalCustomers.ToString()).Bold();
                                table.Cell().Element(TableCellStyle).Text(summary.TotalTransactions.ToString()).Bold();
                                table.Cell().Element(TableCellStyle).Text($"Rs. {summary.TotalRevenue:N2}").Bold();
                                table.Cell().Element(TableCellStyle).Text($"{summary.AveragePaymentGap:N1} days").Bold();
                                table.Cell().Element(TableCellStyle).Text($"{summary.LatePaymentPercentage:N1}%").Bold();
                            });

                            // --- 3 Visual Graphical Charts in PDF ---
                            column.Item().PaddingTop(10).Text("VISUAL ANALYTICS & GRAPHICAL CHARTS").Bold().FontSize(11).FontColor("#0F172A");

                            column.Item().PaddingTop(4).Row(row =>
                            {
                                row.RelativeItem().Column(col =>
                                {
                                    col.Item().PaddingBottom(2).Text("1. Customer Share (Pie/Donut)").Bold().FontSize(9).FontColor("#334155");
                                    col.Item().Height(140).Svg(PdfChartGenerator.GeneratePieChartSvg(summary.CategoryDistribution, 360, 180));
                                });

                                row.RelativeItem().Column(col =>
                                {
                                    col.Item().PaddingBottom(2).Text("2. Total Revenue Share (Bar Chart)").Bold().FontSize(9).FontColor("#334155");
                                    col.Item().Height(140).Svg(PdfChartGenerator.GenerateRevenueBarChartSvg(summary.CategoryDistribution, 360, 180));
                                });

                                row.RelativeItem().Column(col =>
                                {
                                    col.Item().PaddingBottom(2).Text("3. Avg Payment Gap (Days)").Bold().FontSize(9).FontColor("#334155");
                                    col.Item().Height(140).Svg(PdfChartGenerator.GenerateGapDaysColumnChartSvg(summary.CategoryDistribution, 360, 180));
                                });
                            });

                            column.Item().PaddingTop(10).Text("CATEGORY DISTRIBUTION METRICS").Bold().FontSize(11).FontColor("#0F172A");

                            column.Item().PaddingTop(4).Table(table =>
                            {
                                table.ColumnsDefinition(cols =>
                                {
                                    cols.ConstantColumn(100);
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                    cols.RelativeColumn();
                                });

                                table.Header(header =>
                                {
                                    header.Cell().Element(TableHeaderStyle).Text("Category");
                                    header.Cell().Element(TableHeaderStyle).Text("Customer Volume");
                                    header.Cell().Element(TableHeaderStyle).Text("Share %");
                                    header.Cell().Element(TableHeaderStyle).Text("Total Revenue (LKR)");
                                    header.Cell().Element(TableHeaderStyle).Text("Avg Payment Gap");
                                });

                                foreach (var cat in summary.CategoryDistribution)
                                {
                                    var color = GetCategoryHexColor(cat.Category);
                                    var efficiency = GetCategoryEfficiencyLabel(cat.Category);

                                    table.Cell().Element(TableCellStyle).Text(cat.Category).Bold().FontColor(color);
                                    table.Cell().Element(TableCellStyle).Text($"{cat.CustomerCount} customers");
                                    table.Cell().Element(TableCellStyle).Text($"{cat.Percentage:N1}%");
                                    table.Cell().Element(TableCellStyle).Text($"Rs. {cat.TotalRevenue:N2}");
                                    table.Cell().Element(TableCellStyle).Text($"{cat.AverageGapDays:N1} days ({efficiency})");
                                }
                            });
                        }

                        column.Item().PaddingTop(14).Text("DETAILED TRANSACTIONS AUDIT LOG").Bold().FontSize(11).FontColor("#0F172A");

                        column.Item().PaddingTop(4).Table(table =>
                        {
                            table.ColumnsDefinition(cols =>
                            {
                                cols.ConstantColumn(85);
                                cols.ConstantColumn(85);
                                cols.ConstantColumn(95);
                                cols.ConstantColumn(70);
                                cols.ConstantColumn(70);
                                cols.ConstantColumn(45);
                                cols.RelativeColumn();
                                cols.ConstantColumn(75);
                                cols.ConstantColumn(75);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Bill ID");
                                header.Cell().Element(TableHeaderStyle).Text("Receipt No");
                                header.Cell().Element(TableHeaderStyle).Text("Account No");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Date");
                                header.Cell().Element(TableHeaderStyle).Text("Pay Date");
                                header.Cell().Element(TableHeaderStyle).Text("Gap");
                                header.Cell().Element(TableHeaderStyle).Text("Category");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Value");
                                header.Cell().Element(TableHeaderStyle).Text("Paid Value");
                            });

                            foreach (var row in rows)
                            {
                                var catColor = GetCategoryHexColor(row.Category);

                                table.Cell().Element(TableCellStyle).Text(row.BillId);
                                table.Cell().Element(TableCellStyle).Text(row.ReceiptNo);
                                table.Cell().Element(TableCellStyle).Text(row.AccountNo).Bold();
                                table.Cell().Element(TableCellStyle).Text(row.BillDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text(row.PaymentDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text($"{row.GapDays} d");
                                table.Cell().Element(TableCellStyle).Text(row.Category).FontColor(catColor).Bold();
                                table.Cell().Element(TableCellStyle).Text($"Rs. {row.BillAmount:N2}");
                                table.Cell().Element(TableCellStyle).Text($"Rs. {row.PaymentAmount:N2}").Bold();
                            }
                        });
                    });

                    page.Footer().PaddingTop(8).Row(row =>
                    {
                        row.RelativeItem().Text("LECO Enterprise Analytics System · Confidential").FontSize(8).FontColor(Colors.Grey.Medium);
                        row.RelativeItem().AlignRight().Text(text =>
                        {
                            text.Span("Page ").FontSize(8).FontColor(Colors.Grey.Medium);
                            text.CurrentPageNumber().FontSize(8).FontColor(Colors.Grey.Medium);
                            text.Span(" of ").FontSize(8).FontColor(Colors.Grey.Medium);
                            text.TotalPages().FontSize(8).FontColor(Colors.Grey.Medium);
                        });
                    });
                });
            });

            return File(document.GeneratePdf(), "application/pdf", $"{baseName}-{exportDate}.pdf");
        }

        private IActionResult ExportSummaryCsv(string baseName, string exportDate, ReportSummaryDto summary)
        {
            var csv = new StringBuilder();
            csv.AppendLine("Metric,Value");
            csv.AppendLine($"Total Customers,{summary.TotalCustomers}");
            csv.AppendLine($"Total Transactions,{summary.TotalTransactions}");
            csv.AppendLine($"Total Revenue,{summary.TotalRevenue.ToString(CultureInfo.InvariantCulture)}");
            csv.AppendLine($"Average Payment Gap,{summary.AveragePaymentGap.ToString(CultureInfo.InvariantCulture)}");
            csv.AppendLine($"Late Payment Percentage,{summary.LatePaymentPercentage.ToString(CultureInfo.InvariantCulture)}");
            csv.AppendLine();
            csv.AppendLine("Category,Customers,Percentage,Revenue,Average Gap Days");

            foreach (var item in summary.CategoryDistribution)
            {
                csv.AppendLine(string.Join(",", new[]
                {
                    EscapeCsv(item.Category),
                    item.CustomerCount.ToString(CultureInfo.InvariantCulture),
                    item.Percentage.ToString(CultureInfo.InvariantCulture),
                    item.TotalRevenue.ToString(CultureInfo.InvariantCulture),
                    item.AverageGapDays.ToString(CultureInfo.InvariantCulture)
                }));
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"{baseName}-{exportDate}.csv");
        }

        private IActionResult ExportSummaryExcel(string baseName, string exportDate, ReportSummaryDto summary)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            using var package = new ExcelPackage();

            var summarySheet = package.Workbook.Worksheets.Add("Summary");
            summarySheet.Cells[1, 1].Value = "Generated At";
            summarySheet.Cells[1, 2].Value = summary.GeneratedAt.ToString("u");
            summarySheet.Cells[2, 1].Value = "Total Customers";
            summarySheet.Cells[2, 2].Value = summary.TotalCustomers;
            summarySheet.Cells[3, 1].Value = "Total Transactions";
            summarySheet.Cells[3, 2].Value = summary.TotalTransactions;
            summarySheet.Cells[4, 1].Value = "Total Revenue";
            summarySheet.Cells[4, 2].Value = summary.TotalRevenue;
            summarySheet.Cells[5, 1].Value = "Average Payment Gap";
            summarySheet.Cells[5, 2].Value = summary.AveragePaymentGap;
            summarySheet.Cells[6, 1].Value = "Late Payment Percentage";
            summarySheet.Cells[6, 2].Value = summary.LatePaymentPercentage;

            var categorySheet = package.Workbook.Worksheets.Add("Categories");
            var headers = new[] { "Category", "Customers", "Percentage", "Revenue", "Average Gap Days" };
            for (var index = 0; index < headers.Length; index++)
            {
                categorySheet.Cells[1, index + 1].Value = headers[index];
                categorySheet.Cells[1, index + 1].Style.Font.Bold = true;
                categorySheet.Cells[1, index + 1].Style.Fill.PatternType = ExcelFillStyle.Solid;
                categorySheet.Cells[1, index + 1].Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.FromArgb(15, 23, 42));
                categorySheet.Cells[1, index + 1].Style.Font.Color.SetColor(System.Drawing.Color.White);
            }

            for (var rowIndex = 0; rowIndex < summary.CategoryDistribution.Count; rowIndex++)
            {
                var item = summary.CategoryDistribution[rowIndex];
                var excelRow = rowIndex + 2;
                categorySheet.Cells[excelRow, 1].Value = item.Category;
                categorySheet.Cells[excelRow, 2].Value = item.CustomerCount;
                categorySheet.Cells[excelRow, 3].Value = item.Percentage;
                categorySheet.Cells[excelRow, 4].Value = item.TotalRevenue;
                categorySheet.Cells[excelRow, 5].Value = item.AverageGapDays;
            }

            if (summarySheet.Dimension != null)
            {
                summarySheet.Cells[summarySheet.Dimension.Address].AutoFitColumns();
            }

            if (categorySheet.Dimension != null)
            {
                categorySheet.Cells[categorySheet.Dimension.Address].AutoFitColumns();
                categorySheet.Cells[1, 1, 1, headers.Length].AutoFilter = true;
            }

            return File(package.GetAsByteArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{baseName}-{exportDate}.xlsx");
        }

        private IActionResult ExportSummaryPdf(string baseName, string exportDate, ReportSummaryDto summary, string? billingCycle = null)
        {
            QuestPDF.Settings.License = LicenseType.Community;
            var cycleLabel = string.IsNullOrWhiteSpace(billingCycle) ? "CYC-01 (June 2026)" : billingCycle;

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4.Landscape());
                    page.Margin(20);
                    page.DefaultTextStyle(x => x.FontSize(9).FontFamily("Helvetica"));

                    page.Header().Column(column =>
                    {
                        column.Item().Background("#0F172A").Padding(12).Row(row =>
                        {
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().Text("LECO BILL PAYMENT GAP ANALYTICS REPORT").Bold().FontSize(16).FontColor(Colors.White);
                                col.Item().Text("Lanka Electricity Company (Private) Limited — Executive Management Summary").FontSize(9).FontColor(Colors.Grey.Lighten2);
                            });

                            row.ConstantItem(180).Column(col =>
                            {
                                col.Item().AlignRight().Text($"CYCLE: {cycleLabel}").Bold().FontSize(11).FontColor(Colors.Cyan.Lighten2);
                                col.Item().AlignRight().Text($"Export Date: {DateTime.UtcNow:yyyy-MM-dd HH:mm} UTC").FontSize(8).FontColor(Colors.Grey.Lighten1);
                            });
                        });
                    });

                    page.Content().Column(column =>
                    {
                        column.Item().PaddingTop(10).Text($"EXECUTIVE OVERVIEW ({cycleLabel})").Bold().FontSize(12).FontColor("#0F172A");

                        column.Item().PaddingTop(6).Table(table =>
                        {
                            table.ColumnsDefinition(cols =>
                            {
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Total Customers");
                                header.Cell().Element(TableHeaderStyle).Text("Total Transactions");
                                header.Cell().Element(TableHeaderStyle).Text("Total Revenue (LKR)");
                                header.Cell().Element(TableHeaderStyle).Text("Avg Payment Gap");
                                header.Cell().Element(TableHeaderStyle).Text("Late Payment Rate");
                            });

                            table.Cell().Element(TableCellStyle).Text(summary.TotalCustomers.ToString()).Bold();
                            table.Cell().Element(TableCellStyle).Text(summary.TotalTransactions.ToString()).Bold();
                            table.Cell().Element(TableCellStyle).Text($"Rs. {summary.TotalRevenue:N2}").Bold();
                            table.Cell().Element(TableCellStyle).Text($"{summary.AveragePaymentGap:N1} days").Bold();
                            table.Cell().Element(TableCellStyle).Text($"{summary.LatePaymentPercentage:N1}%").Bold();
                        });

                        // --- 3 Visual Graphical Charts in PDF Summary ---
                        column.Item().PaddingTop(12).Text("VISUAL ANALYTICS & GRAPHICAL CHARTS").Bold().FontSize(12).FontColor("#0F172A");

                        column.Item().PaddingTop(6).Row(row =>
                        {
                            row.RelativeItem().Column(col =>
                            {
                                col.Item().PaddingBottom(3).Text("1. Customer Distribution (Pie/Donut)").Bold().FontSize(9.5f).FontColor("#334155");
                                col.Item().Height(150).Svg(PdfChartGenerator.GeneratePieChartSvg(summary.CategoryDistribution, 360, 180));
                            });

                            row.RelativeItem().Column(col =>
                            {
                                col.Item().PaddingBottom(3).Text("2. Total Revenue Share (Bar Chart)").Bold().FontSize(9.5f).FontColor("#334155");
                                col.Item().Height(150).Svg(PdfChartGenerator.GenerateRevenueBarChartSvg(summary.CategoryDistribution, 360, 180));
                            });

                            row.RelativeItem().Column(col =>
                            {
                                col.Item().PaddingBottom(3).Text("3. Avg Payment Gap (Days)").Bold().FontSize(9.5f).FontColor("#334155");
                                col.Item().Height(150).Svg(PdfChartGenerator.GenerateGapDaysColumnChartSvg(summary.CategoryDistribution, 360, 180));
                            });
                        });

                        column.Item().PaddingTop(12).Text("CATEGORY DISTRIBUTION BREAKDOWN").Bold().FontSize(12).FontColor("#0F172A");

                        column.Item().PaddingTop(6).Table(table =>
                        {
                            table.ColumnsDefinition(cols =>
                            {
                                cols.ConstantColumn(110);
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                                cols.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Payment Category");
                                header.Cell().Element(TableHeaderStyle).Text("Customer Volume");
                                header.Cell().Element(TableHeaderStyle).Text("Share %");
                                header.Cell().Element(TableHeaderStyle).Text("Total Revenue (LKR)");
                                header.Cell().Element(TableHeaderStyle).Text("Avg Payment Gap");
                            });

                            foreach (var item in summary.CategoryDistribution)
                            {
                                var color = GetCategoryHexColor(item.Category);
                                var efficiency = GetCategoryEfficiencyLabel(item.Category);

                                table.Cell().Element(TableCellStyle).Text(item.Category).Bold().FontColor(color);
                                table.Cell().Element(TableCellStyle).Text($"{item.CustomerCount} customers");
                                table.Cell().Element(TableCellStyle).Text($"{item.Percentage:N1}%");
                                table.Cell().Element(TableCellStyle).Text($"Rs. {item.TotalRevenue:N2}");
                                table.Cell().Element(TableCellStyle).Text($"{item.AverageGapDays:N1} days ({efficiency})");
                            }
                        });
                    });

                    page.Footer().PaddingTop(8).Row(row =>
                    {
                        row.RelativeItem().Text("LECO Enterprise Analytics System · Confidential").FontSize(8).FontColor(Colors.Grey.Medium);
                        row.RelativeItem().AlignRight().Text(text =>
                        {
                            text.Span("Page ").FontSize(8).FontColor(Colors.Grey.Medium);
                            text.CurrentPageNumber().FontSize(8).FontColor(Colors.Grey.Medium);
                            text.Span(" of ").FontSize(8).FontColor(Colors.Grey.Medium);
                            text.TotalPages().FontSize(8).FontColor(Colors.Grey.Medium);
                        });
                    });
                });
            });

            return File(document.GeneratePdf(), "application/pdf", $"{baseName}-{exportDate}.pdf");
        }

        private static string GetCategoryHexColor(string category)
        {
            return category?.Trim().ToLowerInvariant() switch
            {
                "1st week" => "#10B981", // Emerald
                "2nd week" => "#2563EB", // Blue
                "3rd week" => "#D97706", // Amber
                "4th week" => "#EA580C", // Orange
                "late"     => "#E11D48", // Rose
                _          => "#475569"  // Slate
            };
        }

        private static string GetCategoryEfficiencyLabel(string category)
        {
            return category?.Trim().ToLowerInvariant() switch
            {
                "1st week" => "Optimal (0-7d)",
                "2nd week" => "Good (8-14d)",
                "3rd week" => "Moderate (15-21d)",
                "4th week" => "Attention (22-28d)",
                "late"     => "High Risk (>28d)",
                _          => "Standard"
            };
        }

        private static string EscapeCsv(string value)
        {
            if (string.IsNullOrEmpty(value)) return string.Empty;
            var escaped = value.Replace("\"", "\"\"");
            return $"\"{escaped}\"";
        }

        private static IContainer TableHeaderStyle(IContainer container)
        {
            return container
                .Background("#0F172A")
                .Padding(6)
                .DefaultTextStyle(x => x.FontColor(Colors.White).Bold())
                .AlignMiddle();
        }

        private static IContainer TableCellStyle(IContainer container)
        {
            return container.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(5).AlignMiddle();
        }
    }
}