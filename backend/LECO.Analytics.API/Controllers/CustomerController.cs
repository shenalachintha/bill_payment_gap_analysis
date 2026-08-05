using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CustomerController : ControllerBase
    {
        private readonly ICustomerService _customerService;

        public CustomerController(ICustomerService customerService)
        {
            _customerService = customerService;
        }

        /// <summary>
        /// Searches and retrieves customer payment gap analytics profile by Account Number.
        /// </summary>
        /// <param name="accountNo">The customer account number.</param>
        /// <returns>Customer profile including bill information, payment history, total paid amount, average gap days, and current category.</returns>
        [HttpGet("search/{accountNo}")]
        [HttpGet("{accountNo}")]
        [ProducesResponseType(typeof(ApiResponse<CustomerProfileDto>), 200)]
        [ProducesResponseType(typeof(ApiResponse<object>), 400)]
        [ProducesResponseType(typeof(ApiResponse<object>), 404)]
        public async Task<IActionResult> GetByAccountNo(string accountNo)
        {
            if (string.IsNullOrWhiteSpace(accountNo))
            {
                return BadRequest(ApiResponse<object>.FailureResponse("Account number is required and cannot be empty.", statusCode: 400));
            }

            var customer = await _customerService.GetCustomerByAccountNoAsync(accountNo);
            if (customer == null)
            {
                return NotFound(ApiResponse<object>.FailureResponse($"Customer with account number '{accountNo}' not found.", statusCode: 404));
            }

            return Ok(ApiResponse<CustomerProfileDto>.SuccessResponse(customer, "Customer profile retrieved successfully"));
        }
    }
}
