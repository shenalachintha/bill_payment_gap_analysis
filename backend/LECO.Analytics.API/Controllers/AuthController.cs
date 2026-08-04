using System.Threading.Tasks;
using LECO.Analytics.API.Models;
using LECO.Analytics.Application.DTOs;
using LECO.Analytics.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace LECO.Analytics.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        /// <summary>
        /// Authenticates user and returns JWT Bearer token
        /// </summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ApiResponse<object>.FailureResponse("Username and password are required.", statusCode: 400));
            }

            var response = await _authService.LoginAsync(request);
            if (response == null)
            {
                return Unauthorized(ApiResponse<object>.FailureResponse("Invalid username or password.", statusCode: 401));
            }

            return Ok(ApiResponse<LoginResponseDto>.SuccessResponse(response, "Authentication successful", statusCode: 200));
        }
    }
}
