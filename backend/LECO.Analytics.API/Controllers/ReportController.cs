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

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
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
        public async Task<IActionResult> GetSummary([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null)
        {
            var summary = await _reportService.GetSummaryAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount);
            return Ok(ApiResponse<ReportSummaryDto>.SuccessResponse(summary, "Report summary retrieved successfully"));
        }

        [HttpGet("transactions")]
        [ProducesResponseType(typeof(ApiResponse<IEnumerable<ReportTransactionDto>>), 200)]
        public async Task<IActionResult> GetTransactions([FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null)
        {
            var transactions = await _reportService.GetTransactionsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount);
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
        public async Task<IActionResult> ExportTransactions([FromQuery] string format = "csv", [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null)
        {
            var transactions = (await _reportService.GetTransactionsAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount)).ToList();
            return CreateExportResult(format, "transactions", transactions, (ReportSummaryDto?)null);
        }

        [HttpGet("summary/export")]
        public async Task<IActionResult> ExportSummary([FromQuery] string format = "csv", [FromQuery] DateTime? startDate = null, [FromQuery] DateTime? endDate = null, [FromQuery] string? category = null, [FromQuery] string? paymentStatus = null, [FromQuery] decimal? minAmount = null, [FromQuery] decimal? maxAmount = null)
        {
            var summary = await _reportService.GetSummaryAsync(startDate, endDate, category, paymentStatus, minAmount, maxAmount);
            var exportDate = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);
            var normalized = format.Trim().ToLowerInvariant();

            return normalized switch
            {
                "excel" or "xlsx" => ExportSummaryExcel("summary", exportDate, summary),
                "pdf" => ExportSummaryPdf("summary", exportDate, summary),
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
            }).ToList(), customer);
        }

        private IActionResult CreateExportResult(string format, string baseName, IEnumerable<ReportTransactionDto> transactions, ReportSummaryDto? summary)
        {
            var normalized = format.Trim().ToLowerInvariant();
            var exportDate = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);

            return normalized switch
            {
                "excel" or "xlsx" => ExportExcel(baseName, exportDate, transactions.ToList(), summary),
                "pdf" => ExportPdf(baseName, exportDate, transactions.ToList(), summary),
                _ => ExportCsv(baseName, exportDate, transactions.ToList(), summary)
            };
        }

        private IActionResult CreateExportResult(string format, string baseName, IEnumerable<WeeklySummaryDto> categoryDistribution, ReportSummaryDto summary)
        {
            var rows = categoryDistribution.Select(item => new ReportTransactionDto
            {
                AccountNo = item.Category,
                Category = item.Category,
                PaymentAmount = item.TotalRevenue,
                GapDays = (int)Math.Round(item.AverageGapDays, 0),
                BillAmount = 0,
                PaymentStatus = string.Empty,
                BillStatus = string.Empty
            }).ToList();

            return CreateExportResult(format, baseName, rows, summary);
        }

        private IActionResult CreateExportResult(string format, string baseName, List<ReportTransactionDto> transactions, CustomerProfileDto customer)
        {
            var normalized = format.Trim().ToLowerInvariant();
            var exportDate = DateTime.UtcNow.ToString("yyyyMMdd-HHmmss", CultureInfo.InvariantCulture);

            return normalized switch
            {
                "excel" or "xlsx" => ExportCustomerExcel(baseName, exportDate, customer, transactions),
                "pdf" => ExportCustomerPdf(baseName, exportDate, customer, transactions),
                _ => ExportCustomerCsv(baseName, exportDate, customer, transactions)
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

            worksheet.Cells[worksheet.Dimension.Address].AutoFitColumns();
            worksheet.Cells[1, 1, 1, headers.Length].AutoFilter = true;

            if (summary != null)
            {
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
                summarySheet.Cells[8, 1].Value = "Category";
                summarySheet.Cells[8, 2].Value = "Customers";
                summarySheet.Cells[8, 3].Value = "Percentage";
                summarySheet.Cells[8, 4].Value = "Revenue";
                summarySheet.Cells[8, 5].Value = "Average Gap Days";

                for (var index = 0; index < summary.CategoryDistribution.Count; index++)
                {
                    var item = summary.CategoryDistribution[index];
                    var excelRow = index + 9;
                    summarySheet.Cells[excelRow, 1].Value = item.Category;
                    summarySheet.Cells[excelRow, 2].Value = item.CustomerCount;
                    summarySheet.Cells[excelRow, 3].Value = item.Percentage;
                    summarySheet.Cells[excelRow, 4].Value = item.TotalRevenue;
                    summarySheet.Cells[excelRow, 5].Value = item.AverageGapDays;
                }

                summarySheet.Cells[summarySheet.Dimension.Address].AutoFitColumns();
            }

            return File(package.GetAsByteArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{baseName}-{exportDate}.xlsx");
        }

        private IActionResult ExportPdf(string baseName, string exportDate, List<ReportTransactionDto> rows, ReportSummaryDto? summary)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4.Landscape());
                    page.Margin(20);
                    page.DefaultTextStyle(x => x.FontSize(9));

                    page.Header().Column(column =>
                    {
                        column.Item().Text($"LECO {baseName.ToUpperInvariant()} Report").SemiBold().FontSize(18).FontColor(Colors.Blue.Darken3);
                        column.Item().Text($"Generated {DateTime.UtcNow:u}").FontSize(9).FontColor(Colors.Grey.Darken1);
                    });

                    page.Content().Column(column =>
                    {
                        if (summary != null)
                        {
                            column.Item().PaddingVertical(8).Table(table =>
                            {
                                table.ColumnsDefinition(columns =>
                                {
                                    columns.RelativeColumn();
                                    columns.RelativeColumn();
                                    columns.RelativeColumn();
                                    columns.RelativeColumn();
                                });

                                table.Header(header =>
                                {
                                    header.Cell().Element(CellStyle).Text("Total Customers");
                                    header.Cell().Element(CellStyle).Text("Total Revenue");
                                    header.Cell().Element(CellStyle).Text("Average Gap");
                                    header.Cell().Element(CellStyle).Text("Late Payment %");
                                });

                                table.Cell().Element(ValueStyle).Text(summary.TotalCustomers.ToString());
                                table.Cell().Element(ValueStyle).Text(summary.TotalRevenue.ToString("N2"));
                                table.Cell().Element(ValueStyle).Text(summary.AveragePaymentGap.ToString("N2"));
                                table.Cell().Element(ValueStyle).Text(summary.LatePaymentPercentage.ToString("N2"));
                            });
                        }

                        column.Item().PaddingTop(8).Text("Transactions").SemiBold().FontSize(12);

                        column.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(60);
                                columns.ConstantColumn(70);
                                columns.RelativeColumn(1.5f);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(50);
                                columns.RelativeColumn();
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Bill ID");
                                header.Cell().Element(TableHeaderStyle).Text("Receipt");
                                header.Cell().Element(TableHeaderStyle).Text("Account");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Date");
                                header.Cell().Element(TableHeaderStyle).Text("Pay Date");
                                header.Cell().Element(TableHeaderStyle).Text("Gap");
                                header.Cell().Element(TableHeaderStyle).Text("Category");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Amt");
                                header.Cell().Element(TableHeaderStyle).Text("Pay Amt");
                            });

                            foreach (var row in rows)
                            {
                                table.Cell().Element(TableCellStyle).Text(row.BillId);
                                table.Cell().Element(TableCellStyle).Text(row.ReceiptNo);
                                table.Cell().Element(TableCellStyle).Text(row.AccountNo);
                                table.Cell().Element(TableCellStyle).Text(row.BillDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text(row.PaymentDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text($"{row.GapDays}");
                                table.Cell().Element(TableCellStyle).Text(row.Category);
                                table.Cell().Element(TableCellStyle).Text(row.BillAmount.ToString("N2"));
                                table.Cell().Element(TableCellStyle).Text(row.PaymentAmount.ToString("N2"));
                            }
                        });
                    });

                    page.Footer().AlignCenter().Text(text =>
                    {
                        text.Span("Page ");
                        text.CurrentPageNumber();
                        text.Span(" of ");
                        text.TotalPages();
                    });
                });
            });

            return File(document.GeneratePdf(), "application/pdf", $"{baseName}-{exportDate}.pdf");
        }

        private IActionResult ExportCustomerCsv(string baseName, string exportDate, CustomerProfileDto customer, List<ReportTransactionDto> rows)
        {
            var csv = new StringBuilder();
            csv.AppendLine($"Customer,{EscapeCsv(customer.AccountNo)}");
            csv.AppendLine($"Current Category,{EscapeCsv(customer.CurrentCategory)}");
            csv.AppendLine($"Average Gap Days,{customer.AverageGapDays.ToString(CultureInfo.InvariantCulture)}");
            csv.AppendLine($"Total Paid Amount,{customer.TotalPaidAmount.ToString(CultureInfo.InvariantCulture)}");
            csv.AppendLine();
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

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"{baseName}-{exportDate}.csv");
        }

        private IActionResult ExportCustomerExcel(string baseName, string exportDate, CustomerProfileDto customer, List<ReportTransactionDto> rows)
        {
            ExcelPackage.LicenseContext = LicenseContext.NonCommercial;
            using var package = new ExcelPackage();

            var worksheet = package.Workbook.Worksheets.Add("Customer");
            worksheet.Cells[1, 1].Value = "Account No";
            worksheet.Cells[1, 2].Value = customer.AccountNo;
            worksheet.Cells[2, 1].Value = "Current Category";
            worksheet.Cells[2, 2].Value = customer.CurrentCategory;
            worksheet.Cells[3, 1].Value = "Average Gap Days";
            worksheet.Cells[3, 2].Value = customer.AverageGapDays;
            worksheet.Cells[4, 1].Value = "Total Paid Amount";
            worksheet.Cells[4, 2].Value = customer.TotalPaidAmount;

            var headers = new[] { "Bill ID", "Receipt No", "Account No", "Bill Date", "Payment Date", "Gap Days", "Category", "Bill Amount", "Payment Amount", "Bill Status", "Payment Status" };
            for (var index = 0; index < headers.Length; index++)
            {
                worksheet.Cells[6, index + 1].Value = headers[index];
                worksheet.Cells[6, index + 1].Style.Font.Bold = true;
            }

            for (var rowIndex = 0; rowIndex < rows.Count; rowIndex++)
            {
                var row = rows[rowIndex];
                var excelRow = rowIndex + 7;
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

            worksheet.Cells[worksheet.Dimension.Address].AutoFitColumns();
            return File(package.GetAsByteArray(), "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"{baseName}-{exportDate}.xlsx");
        }

        private IActionResult ExportCustomerPdf(string baseName, string exportDate, CustomerProfileDto customer, List<ReportTransactionDto> rows)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4.Landscape());
                    page.Margin(20);
                    page.DefaultTextStyle(x => x.FontSize(9));

                    page.Header().Text($"Customer Report - {customer.AccountNo}").SemiBold().FontSize(18);

                    page.Content().Column(column =>
                    {
                        column.Item().Text($"Current Category: {customer.CurrentCategory}");
                        column.Item().Text($"Average Gap Days: {customer.AverageGapDays:N2}");
                        column.Item().Text($"Total Paid Amount: {customer.TotalPaidAmount:N2}");
                        column.Item().PaddingTop(8).Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(50);
                                columns.RelativeColumn();
                                columns.ConstantColumn(70);
                                columns.ConstantColumn(70);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Bill ID");
                                header.Cell().Element(TableHeaderStyle).Text("Receipt");
                                header.Cell().Element(TableHeaderStyle).Text("Account");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Date");
                                header.Cell().Element(TableHeaderStyle).Text("Pay Date");
                                header.Cell().Element(TableHeaderStyle).Text("Gap");
                                header.Cell().Element(TableHeaderStyle).Text("Category");
                                header.Cell().Element(TableHeaderStyle).Text("Bill Amt");
                                header.Cell().Element(TableHeaderStyle).Text("Pay Amt");
                            });

                            foreach (var row in rows)
                            {
                                table.Cell().Element(TableCellStyle).Text(row.BillId);
                                table.Cell().Element(TableCellStyle).Text(row.ReceiptNo);
                                table.Cell().Element(TableCellStyle).Text(row.AccountNo);
                                table.Cell().Element(TableCellStyle).Text(row.BillDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text(row.PaymentDate.ToString("yyyy-MM-dd"));
                                table.Cell().Element(TableCellStyle).Text(row.GapDays.ToString(CultureInfo.InvariantCulture));
                                table.Cell().Element(TableCellStyle).Text(row.Category);
                                table.Cell().Element(TableCellStyle).Text(row.BillAmount.ToString("N2"));
                                table.Cell().Element(TableCellStyle).Text(row.PaymentAmount.ToString("N2"));
                            }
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

        private IActionResult ExportSummaryPdf(string baseName, string exportDate, ReportSummaryDto summary)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            var document = Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4.Landscape());
                    page.Margin(20);
                    page.DefaultTextStyle(x => x.FontSize(9));

                    page.Header().Text("LECO Summary Report").SemiBold().FontSize(18);

                    page.Content().Column(column =>
                    {
                        column.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn();
                                columns.RelativeColumn();
                                columns.RelativeColumn();
                                columns.RelativeColumn();
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Total Customers");
                                header.Cell().Element(TableHeaderStyle).Text("Total Revenue");
                                header.Cell().Element(TableHeaderStyle).Text("Average Gap");
                                header.Cell().Element(TableHeaderStyle).Text("Late Payment %");
                            });

                            table.Cell().Element(ValueStyle).Text(summary.TotalCustomers.ToString());
                            table.Cell().Element(ValueStyle).Text(summary.TotalRevenue.ToString("N2"));
                            table.Cell().Element(ValueStyle).Text(summary.AveragePaymentGap.ToString("N2"));
                            table.Cell().Element(ValueStyle).Text(summary.LatePaymentPercentage.ToString("N2"));
                        });

                        column.Item().PaddingTop(10).Text("Category Distribution").SemiBold().FontSize(12);

                        column.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn();
                                columns.ConstantColumn(80);
                                columns.ConstantColumn(80);
                                columns.ConstantColumn(90);
                                columns.ConstantColumn(90);
                            });

                            table.Header(header =>
                            {
                                header.Cell().Element(TableHeaderStyle).Text("Category");
                                header.Cell().Element(TableHeaderStyle).Text("Customers");
                                header.Cell().Element(TableHeaderStyle).Text("Percent");
                                header.Cell().Element(TableHeaderStyle).Text("Revenue");
                                header.Cell().Element(TableHeaderStyle).Text("Avg Gap");
                            });

                            foreach (var item in summary.CategoryDistribution)
                            {
                                table.Cell().Element(TableCellStyle).Text(item.Category);
                                table.Cell().Element(TableCellStyle).Text(item.CustomerCount.ToString());
                                table.Cell().Element(TableCellStyle).Text(item.Percentage.ToString("N2"));
                                table.Cell().Element(TableCellStyle).Text(item.TotalRevenue.ToString("N2"));
                                table.Cell().Element(TableCellStyle).Text(item.AverageGapDays.ToString("N2"));
                            }
                        });
                    });
                });
            });

            return File(document.GeneratePdf(), "application/pdf", $"{baseName}-{exportDate}.pdf");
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
                .Background(Colors.Blue.Darken3)
                .Padding(4)
                .DefaultTextStyle(x => x.FontColor(Colors.White).SemiBold())
                .AlignMiddle();
        }

        private static IContainer TableCellStyle(IContainer container)
        {
            return container.BorderBottom(1).BorderColor(Colors.Grey.Lighten2).Padding(4);
        }

        private static IContainer CellStyle(IContainer container)
        {
            return container.Background(Colors.Grey.Lighten3).Padding(6);
        }

        private static IContainer ValueStyle(IContainer container)
        {
            return container.Background(Colors.White).Padding(6);
        }
    }
}