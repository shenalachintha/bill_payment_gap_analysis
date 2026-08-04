using System.Threading.Tasks;
using LECO.Analytics.Application.DTOs;

namespace LECO.Analytics.Application.Interfaces
{
    public interface IAuthService
    {
        Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
    }
}
