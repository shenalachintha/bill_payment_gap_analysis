using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _customerService;

        public CustomerController(ICustomerService customerService)
        {
            _customerService = customerService;
        }

        [HttpGet("{accountNo}")]
        public async Task<IActionResult> GetByAccountNo(string accountNo)
        {
            var customer = await _customerService.GetCustomerByAccountNoAsync(accountNo);
            if (customer == null)
            {
                return NotFound(ApiResponse<object>.FailureResponse($"Customer with account number '{accountNo}' not found.", statusCode: 404));
            }
            return Ok(ApiResponse<CustomerProfileDto>.SuccessResponse(customer, "Customer profile retrieved successfully"));
        }

        [HttpGet("{accountNo}/transactions")]
        public async Task<IActionResult> GetTransactions(string accountNo)
        {
            var transactions = await _customerService.GetCustomerTransactionsAsync(accountNo);
            return Ok(ApiResponse<object>.SuccessResponse(transactions, "Customer transactions retrieved successfully"));
        }
    }
}
